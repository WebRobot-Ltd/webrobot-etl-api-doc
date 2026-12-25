---
title: Gateway LLM
description: "Chiamare i modelli da un solo endpoint compatibile con OpenAI, servire un modello a pesi aperti o addestrato da te, serverless o su GPU dedicata, e usarlo nei tuoi agenti."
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

Scegli come farlo girare:

| | Serverless | Dedicato |
|---|---|---|
| GPU | La avvia la prima richiesta, si libera quando nessuno usa il modello. | Tua, sempre accesa. |
| Costo | Solo mentre lavora, più 60 secondi dopo l'ultima richiesta. | Ogni ora, finché non lo fermi o finiscono le ore. |
| Prima richiesta dopo una pausa | Aspetta il caricamento del modello: di solito qualche minuto. | Nessuna attesa. |
| Adatto a | Agenti che lavorano ogni tanto. | Molte richieste ravvicinate. |

`GET /webrobot/api/llm-gateway/options` elenca le GPU con il **costo orario** attuale in ciascuna modalità, in dollari e, se paghi a crediti, in crediti. Per ora le GPU si noleggiano su RunPod; seguiranno altri fornitori. Nella console la stessa scelta è in **Models**.

```bash
curl -s https://api.webrobot.eu/api/webrobot/api/llm-gateway/deployments \
  -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" \
  -d '{"model": "Qwen/Qwen3-0.6B", "mode": "serverless", "runpodGpuType": "NVIDIA RTX A5000", "runpodHours": 2}'
```

| Campo | Significato |
|---|---|
| `model` | L'id Hugging Face di un modello a pesi aperti. |
| `fineTuningId` | Al posto di `model`: l'id di un [fine-tuning](./fine-tuning) completato. |
| `mode` | `serverless` o `dedicated` (predefinito). |
| `runpodGpuType` | Il nome esatto della GPU. |
| `runpodHours` | Per quanto tenerlo (1 ora se non lo indichi). Allo scadere la macchina viene eliminata. Per il serverless: il massimo di ore di lavoro in tutto; raggiunta quella spesa, l'endpoint viene eliminato. |
| `adapter`, `name` | L'adattatore prodotto da un [fine-tuning](./fine-tuning), e il nome con cui chiamarlo. |

`GET /webrobot/api/llm-gateway/deployments` mostra lo stato del modello (`loading`, `ready`, `sleeping` per un serverless che in quel momento non costa nulla, oppure `failed` con il motivo in `error`), il costo orario e quando si ferma. `DELETE …/deployments/{executionId}` lo ferma prima.

## Usarlo in agenti CrewAI e AutoGen

In un [profilo di agente](../agents/profiles) scrivi `webrobot/` e il nome del modello servito. Non servono indirizzo né chiave.

```yaml
crews:
  - id: brief_writer
    engine: crewai
    llm_default: webrobot/tender-brief-7     # oppure llm: su un singolo agente
    agents:
      - { id: writer, role: Analista, goal: Scrivere la scheda, backstory: Conosci i bandi pubblici }
    tasks:
      - { id: brief, agent: writer, description: "Riassumi: {notice}", expected_output: Una scheda breve, output_field: brief }

  - id: reviewer
    engine: autogen
    model: webrobot/tender-brief-7
    goal: "Controlla questa scheda: {brief}"
```

Un crew con `engine: autogen` può essere anche un gruppo: elenca i suoi `agents` con `id` e `system_prompt`. Con `speaker_selection: round_robin` parlano in ordine, una volta ciascuno; con `auto`, il valore predefinito, sceglie il modello chi parla, fino a `max_turns` messaggi, e un modello piccolo può scegliere male.

Un modello addestrato su un compito preciso spesso ignora il formato di risposta chiesto da CrewAI. Un agente senza strumenti dà allora il suo testo come risposta; uno con strumenti ha tre tentativi.

Se il modello non è servito quando l'agente parte, l'esecuzione fallisce con un messaggio chiaro. Nei piani gestiti tutti i crew di un profilo così devono usare modelli tuoi, e questi agenti non hanno strumenti: per gli strumenti serve BYOC, o un agente Agent SDK.

## Consumi

`GET /webrobot/api/llm-gateway/usage?hours=24` restituisce richieste, token e costo dei modelli serviti, così puoi confrontare una GPU a ore con un prezzo a token.
