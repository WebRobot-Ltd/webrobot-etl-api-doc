---
title: LLM gateway
description: "Call models through one OpenAI-compatible endpoint, and serve an open-weight model on a GPU by the hour."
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

Start a model on a rented GPU for a number of hours. This spends money: check the hourly price of the GPU first.

```bash
curl -s https://api.webrobot.eu/api/webrobot/api/llm-gateway/deployments \
  -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" \
  -d '{"model": "Qwen/Qwen3-0.6B", "runpodGpuType": "NVIDIA RTX A5000", "runpodHours": 2}'
```

| Field | Meaning |
|---|---|
| `model` | The Hugging Face id of an open-weight model. |
| `runpodGpuType` | The exact name of the GPU. |
| `runpodHours` | How long to keep it (1 hour if you leave it out). The machine is removed when the time is over. |
| `adapter`, `name` | The adapter made by a [fine-tuning](./fine-tuning), and the name to call it by. |

`GET /webrobot/api/llm-gateway/deployments` shows whether the model is `ready`, when it stops and its cost per hour. Loading usually takes a few minutes. `DELETE …/deployments/{executionId}` stops it early.

## Usage

`GET /webrobot/api/llm-gateway/usage?hours=24` returns requests, tokens and the cost of the served models, so that you can compare a GPU by the hour with a price per token.
