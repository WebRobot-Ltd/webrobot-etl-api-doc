---
title: Eseguire gli agenti
description: "Avviare un agente con input e budget, seguirne stato e trascrizione, leggere il risultato."
---

# Eseguire gli agenti

## Avviare

```bash
curl -s https://api.webrobot.eu/api/webrobot/api/agentic/start \
  -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" \
  -d '{
    "profileId": 42,
    "inputs": { "dataset_id": 1234, "goal": "The ten largest price drops, with one line of comment each" },
    "maxBudgetUsd": 0.5,
    "maxTurns": 10
  }'
```

`inputs` riempie i segnaposto del `goal_template` del profilo. `maxBudgetUsd` e `maxTurns` limitano questa esecuzione. Aggiungi `projectId` per metterla in un progetto.

La risposta contiene l'id dell'esecuzione, che prosegue da sola.

## Seguire

| Serve | API (sotto `/webrobot/api`) |
|---|---|
| Stato e risultato | `GET /agentic/{eid}` |
| Trascrizione: testo, chiamate agli strumenti, risultati | `GET /agentic/{eid}/logs?tail=200` |
| Esecuzioni recenti | `GET /agentic/executions?limit=20` |
| Fermare | `DELETE /agentic/{eid}` |

Lo stato passa da `PENDING` a `RUNNING`, poi a `COMPLETED`, `FAILED` o `CANCELLED`. Chiedilo ogni 5-10 secondi. La prima esecuzione può impiegare qualche minuto a partire. Fermarla non annulla il costo del lavoro già fatto.

## Leggere il risultato

`result` è una stringa JSON con una voce per ogni nodo dell'orchestrazione:

```json
{ "analyst": { "analyst": "## Price drops this week\n…" } }
```

La chiave esterna è il nodo, quella interna la crew. In un team leggi l'ultimo nodo.

## Problemi

| Sintomo | Causa |
|---|---|
| 402 | Crediti finiti, o tipo di esecuzione non compreso nel piano. |
| `SPEC_REFUSED` | Il profilo contiene un server di strumenti o un'opzione non ammessi. La risposta dice quale. |
| "Profile is disabled" | Abilitalo in Agent Studio o con una modifica. |
| Un nodo riceve `{researcher}` come testo | Il nome nel suo `goal_template` non è l'id di un nodo che lo precede. |
| "Tool not allowed" | Aggiungi lo strumento ad `allow`. |
