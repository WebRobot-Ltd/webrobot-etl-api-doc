---
title: Orari e trigger
description: "Eseguire agenti a orario, dopo una pipeline o da un altro sistema con un webhook."
---

# Orari e trigger

## Orari

Un admin mette a orario un profilo dalla console o con l'API. La richiesta è la stessa di un'[esecuzione manuale](./runs), inviata come stringa JSON.

```bash
curl -s https://api.webrobot.eu/api/webrobot/api/agentic/schedule \
  -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" \
  -d '{
    "name": "weekly-price-report",
    "cronExpr": "0 7 * * 1",
    "startRequestJson": "{\"profileId\": 42, \"inputs\": {\"goal\": \"Weekly report\"}, \"maxBudgetUsd\": 0.5}",
    "enabled": true
  }'
```

`cronExpr` ha cinque campi ed è in **UTC**. Inviare di nuovo lo stesso `name` aggiorna l'orario. `POST /agentic/schedule/{name}/pause` e `/resume` lo sospendono e lo riprendono, `GET /agentic/schedules` li elenca.

Ogni esecuzione consuma crediti: imposta un budget.

Gli [orari dei progetti](../etl/jobs#orari) eseguono le pipeline e hanno un fuso orario proprio.

## Dopo una pipeline

Collega un profilo a una pipeline salvata e il profilo parte quando quella pipeline viene eseguita:

```bash
curl -s -X PUT https://api.webrobot.eu/api/webrobot/api/agents/$PIPELINE_ID/agentic-profile \
  -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" \
  -d '{"agentic_profile_id": 42}'
```

Invia `null` per togliere il collegamento.

## Trigger webhook

Un trigger permette a un altro sistema di avviare un solo profilo o un solo job, con un token che non può fare altro. Lo crea un admin:

```bash
curl -s https://api.webrobot.eu/api/webrobot/api/agentic/triggers \
  -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" \
  -d '{"label": "new-order", "engine": "agentic", "profileId": 42}'
```

Per una pipeline usa `"engine": "etl"` con `projectId` e `jobId`. Il token si vede **una volta sola**. L'altro sistema poi chiama:

```bash
curl -s https://api.webrobot.eu/api/webrobot/api/agentic/trigger \
  -H "Authorization: Bearer $TRIGGER_TOKEN" -H "Content-Type: application/json" \
  -d '{"inputs": {"goal": "Handle order 5512"}}'
```

È il trigger a decidere quale profilo o job parte, e la chiamata non può cambiarlo. Per revocare un token elimina il trigger.

## Dentro un'app

Le app hanno i propri trigger: un record salvato, un acquisto, una decisione, una data. Vedi [Agenti e automazioni](../app-builder/agents) nell'App Builder.
