---
title: Gateway LLM
description: "Chiamare i modelli da un solo endpoint compatibile con OpenAI, e servire un modello a pesi aperti su una GPU a ore."
---

# Gateway LLM

Il gateway è un unico indirizzo compatibile con OpenAI per i modelli usati dalla tua organizzazione. Lo può usare qualunque client che permetta di impostare un indirizzo base e una chiave.

## Ottenere un token

Il gateway ha un token proprio, di breve durata, così la tua chiave API non finisce mai in un client di terzi.

```bash
curl -s https://api.webrobot.eu/api/webrobot/api/llm-gateway/token \
  -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" \
  -d '{"ttlHours": 24}'
```

`ttlHours` va da 1 a 168. Un token non si può revocare prima della scadenza: tienilo breve.

## Chiamare un modello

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

Sono disponibili le chat completions, con streaming e chiamate a strumenti. `GET …/llm-broker/v1/models` elenca i nomi che puoi usare.

Il gateway guarda il nome del modello. Se la tua organizzazione lo sta servendo, la chiamata va alla tua GPU. Altrimenti va al fornitore per cui hai una [credenziale](../platform/credentials#modelli).

## Servire un modello a pesi aperti

Avvia un modello su una GPU a noleggio per un certo numero di ore. Questo comporta una spesa: controlla prima il prezzo orario della GPU.

```bash
curl -s https://api.webrobot.eu/api/webrobot/api/llm-gateway/deployments \
  -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" \
  -d '{"model": "Qwen/Qwen3-0.6B", "runpodGpuType": "NVIDIA RTX A5000", "runpodHours": 2}'
```

| Campo | Significato |
|---|---|
| `model` | L'id Hugging Face di un modello a pesi aperti. |
| `runpodGpuType` | Il nome esatto della GPU. |
| `runpodHours` | Per quanto tenerlo (1 ora se non lo indichi). Allo scadere la macchina viene eliminata. |
| `adapter`, `name` | L'adattatore prodotto da un [fine-tuning](./fine-tuning), e il nome con cui chiamarlo. |

`GET /webrobot/api/llm-gateway/deployments` mostra se il modello è pronto (`ready`), quando si ferma e il costo orario. Il caricamento richiede di solito qualche minuto. `DELETE …/deployments/{executionId}` lo ferma prima.

## Consumi

`GET /webrobot/api/llm-gateway/usage?hours=24` restituisce richieste, token e costo dei modelli serviti, così puoi confrontare una GPU a ore con un prezzo a token.
