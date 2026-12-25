---
title: LLM gateway
description: "Call models through one OpenAI-compatible endpoint, serve an open-weight or fine-tuned model, serverless or on a dedicated GPU, and use it in your agents."
---

# LLM gateway

The gateway is one OpenAI-compatible address for the models your organization uses. Any client that lets you set a base URL and a key can use it.

## Get a token

The gateway has its own short-lived token, so that your API key never goes into a third-party client.

```bash
curl -s https://api.webrobot.eu/api/webrobot/api/llm-gateway/token \
  -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" \
  -d '{"ttlHours": 24}'
```

`ttlHours` goes from 1 to 168. A token cannot be revoked before it expires: keep it short.

## Call a model

```python
from openai import OpenAI

client = OpenAI(
    base_url="https://api.webrobot.eu/api/webrobot/api/llm-broker/v1",
    api_key=GATEWAY_TOKEN,
)
answer = client.chat.completions.create(
    model="genre-classifier",
    messages=[{"role": "user", "content": "Classify: The Name of the Rose"}],
)
print(answer.choices[0].message.content)
```

Chat completions are supported, with streaming and tool calls. `GET …/llm-broker/v1/models` lists the names you can use.

The gateway looks at the model name. If your organization is serving that model, the call goes to your GPU. Otherwise it goes to the provider for which you have a [credential](../platform/credentials#models).

## Serve an open-weight model

Choose how to run it:

| | Serverless | Dedicated |
|---|---|---|
| GPU | Started by the first request, released when nobody uses the model. | Yours, always on. |
| Cost | Only while it works, plus 60 seconds after the last request. | Every hour, until you stop it or the hours are over. |
| First request after a pause | Waits for the model to load: usually a few minutes. | No wait. |
| Good for | Agents that run now and then. | Many requests close together. |

`GET /webrobot/api/llm-gateway/options` lists the GPUs with their current **cost per hour** in each mode, in dollars and, if you pay with credits, in credits. GPUs are rented on RunPod for now; other providers will follow. In the console the same choice is under **Models**.

```bash
curl -s https://api.webrobot.eu/api/webrobot/api/llm-gateway/deployments \
  -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" \
  -d '{"model": "Qwen/Qwen3-0.6B", "mode": "serverless", "runpodGpuType": "NVIDIA RTX A5000", "runpodHours": 2}'
```

| Field | Meaning |
|---|---|
| `model` | The Hugging Face id of an open-weight model. |
| `fineTuningId` | In place of `model`: the id of a completed [fine-tuning](./fine-tuning). |
| `mode` | `serverless` or `dedicated` (the default). |
| `runpodGpuType` | The exact name of the GPU. |
| `runpodHours` | How long to keep it (1 hour if you leave it out). The machine is removed when the time is over. For serverless: the most hours of work in all; the endpoint is removed when that spend is reached. |
| `adapter`, `name` | The adapter made by a [fine-tuning](./fine-tuning), and the name to call it by. |

`GET /webrobot/api/llm-gateway/deployments` shows the state of the model (`loading`, `ready`, `sleeping` for a serverless one that costs nothing now, or `failed` with the reason in `error`), its cost per hour and when it stops. `DELETE …/deployments/{executionId}` stops it early.

## Use it in CrewAI and AutoGen agents

In an [agent profile](../agents/profiles), write `webrobot/` and the name of the served model. No address and no key are needed.

```yaml
crews:
  - id: brief_writer
    engine: crewai
    llm_default: webrobot/tender-brief-7     # or llm: on a single agent
    agents:
      - { id: writer, role: Analyst, goal: Write the brief, backstory: You know public tenders }
    tasks:
      - { id: brief, agent: writer, description: "Summarise: {notice}", expected_output: A short brief, output_field: brief }

  - id: reviewer
    engine: autogen
    model: webrobot/tender-brief-7
    goal: "Check this brief: {brief}"
```

A crew with `engine: autogen` can also be a group: list its `agents` with `id` and `system_prompt`. With `speaker_selection: round_robin` they speak in order, once each; with `auto`, the default, the model chooses who speaks, up to `max_turns` messages, and a small model may choose badly.

A model trained on a narrow task often ignores the answer format CrewAI asks for. An agent without tools then gives its text as the answer; one with tools gets three tries.

If the model is not being served when the agent runs, the run fails with a clear message. On managed plans every crew of such a profile must use your own models, and these agents have no tools: tools need BYOC, or an Agent SDK agent.

## Usage

`GET /webrobot/api/llm-gateway/usage?hours=24` returns requests, tokens and the cost of the served models, so that you can compare a GPU by the hour with a price per token.
