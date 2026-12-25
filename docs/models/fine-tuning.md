---
title: Fine-tuning
description: "Train an open-weight model on a dataset with LoRA, QLoRA or full fine-tuning, with a cost ceiling and an evaluation."
---

# Fine-tuning

Fine-tuning teaches an open-weight model a narrow task from your examples: classify, extract, rewrite in your style. The result is a small adapter that you can [serve](./gateway#serve-an-open-weight-model).

The platform does the whole chain: it runs the pipeline if needed, turns rows into examples, trains on a rented GPU, and compares the trained model with the original.

In the console, **Models → New fine-tuning** is a wizard in six steps: model, data, examples, training, GPU with its cost per hour, review. The wizard trains language models (full, LoRA, QLoRA); images, music and embeddings are in progress there. The same plan can be written as a manifest.

## The manifest

```yaml
apiVersion: webrobot.eu/v1
kind: FineTuning
metadata:
  name: book-genre-classifier
spec:
  data:
    job: ref:books-job
    run: auto
  examples:
    prompt: "Classify the genre of this book. Answer with the genre only.\nTitle: {title}\nDescription: {description}"
    response: "{category}"
    validation: 0.1
    maxRows: 5000
  model:
    base: Qwen/Qwen3-0.6B
    method: lora
    r: 16
    alpha: 32
    epochs: 3
  compute:
    engine: runpod
    gpu: ["NVIDIA RTX A5000", "NVIDIA RTX 4000 Ada Generation", "NVIDIA RTX A4000"]
    hours: 0.5
  evaluate: true
```

| Key | Meaning |
|---|---|
| `data.job` or `data.dataset` | Where the rows come from. `run` is `auto` (run the job only if it has no output), `always` or `never`. |
| `data` files | Pipeline outputs, or a dataset you uploaded as Parquet, CSV, TSV, JSON or JSONL. |
| `examples.prompt`, `examples.response` | One example per row. Words in braces are columns of the dataset. |
| `examples.teacher` | In place of `response`: a model writes the answers, with `model` and `instruction`. |
| `examples.validation` | The share of examples kept for the evaluation. |
| `model.base` | The Hugging Face id of an open-weight model. |
| `model.method` | `lora`, `qlora` (less GPU memory) or `full`. |
| `compute.gpu` | GPUs in order of preference: the next one is tried when the first is not available. |
| `compute.hours` | The most each stage may last. The cost ceiling is computed from it. |

::: warning Check the licence and the terms
Use a base model whose licence allows your use, and training data you have the right to use. Some providers forbid training other models on the output of theirs: check before you choose a `teacher`.
:::

## Who pays the GPU

- **Plans with credits**: coming soon. The GPU will be ours, with nothing to connect, and its time charged in credits.
- **BYOC plans**: the GPU runs in your own RunPod account, which bills you directly.

To connect RunPod:

1. Create an account at RunPod and add credit under **Billing**. Without a balance no GPU starts.
2. Under [Credentials → API Keys](https://console.runpod.io/user/credentials) create a key with permission **All**.
3. In the console open **Cloud Credentials**, choose RunPod and paste the key in **API Key**. Leave the other fields empty.

In a manifest, name the key with `compute.credential`, the id shown in Cloud Credentials.

## Steps

1. **Validate.** `POST /webrobot/api/manifest/validate` returns the cost ceiling and warns about columns that do not exist.
2. **Apply.** `POST /webrobot/api/manifest/apply` registers the training and returns its id. Nothing starts and nothing is spent.
3. **Start.** `POST /webrobot/api/fine-tuning/{id}/start`. If you pay with credits, the balance must cover the ceiling.
4. **Follow.** `GET /webrobot/api/fine-tuning/{id}`: `pending`, `etl`, `preparing`, `training`, `evaluating`, then `completed`, `failed` or `cancelled`.
5. **Compare.** The evaluation reports the scores of the original model and of the trained one on the examples kept aside. If the trained one is not better, more or cleaner examples usually help more than more epochs.
6. **Serve** the adapter through the [gateway](./gateway#serve-an-open-weight-model).

`POST /webrobot/api/fine-tuning/{id}/cancel` stops a training. The time already used is charged.

## Good examples

- Look at the rows before training: wrong labels are learnt as they are.
- Keep the prompt identical to the one you will use later.
- Start with a small model and a few hundred clean examples, read the evaluation, then grow.

## Music

With `model.type: music` the same chain trains a style adapter for **ACE-Step 1.5**, an open-weight music model, from recordings collected with the [`downloadMedia`](../etl/stages#downloadmedia) stage. Use only recordings in the public domain or with a licence that allows it. The evaluation gives pairs of clips to listen to.
