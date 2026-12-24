---
title: Progetti, job e orari
description: "Creare un job, eseguirlo, seguirne stato e log, metterlo a orario e leggere cosa ha consumato."
---

# Progetti, job e orari

Un **progetto** raggruppa i job e le persone che ci lavorano. Un **job** è una [pipeline](./pipelines) più, se serve, un dataset di input.

```yaml
kind: Job
metadata:
  name: nightly-prices
  project: ref:price-watch
spec:
  agent: ref:price-pipeline
  input:
    dataset: ref:shop-urls
```

Nella console: **Build › Workspace › Projects**, poi i job del progetto.

## Eseguire e seguire

| Passo | API (sotto `/webrobot/api`) |
|---|---|
| Esegui | `POST /projects/id/{projectId}/jobs/{jobId}/execute` |
| Attendi | `GET …/executions/{executionId}/wait?timeoutSec=45` |
| Stato attuale | `GET …/executions/{executionId}/status` |
| Log | `GET …/executions/{executionId}/logs?podType=driver&tail=200` |
| Esecuzioni passate | `GET …/jobs/{jobId}/tasks` |
| Ultimo output valido | `GET …/jobs/{jobId}/latest-output` |
| Ferma | `POST …/jobs/{jobId}/stop`, o `DELETE …/executions/{executionId}` per una sola esecuzione |

`wait` risponde appena l'esecuzione finisce, e al massimo dopo 45 secondi. Richiamalo finché `terminal` è `true`. Se è andata bene restituisce il `taskId` e il dataset di output; se è fallita, la fine del log.

Metti in conto qualche minuto all'inizio: quando l'esecuzione usa macchine proprie, prima si creano e alla fine si eliminano.

## Orari

L'orario appartiene al progetto.

```bash
curl -X PUT https://api.webrobot.eu/api/webrobot/api/projects/id/$PROJECT/schedule \
  -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" \
  -d '{"cronSchedule": "0 6 * * *", "timezone": "Europe/Rome", "jobId": 123, "enabled": true}'
```

`cronSchedule` ha cinque campi: minuto, ora, giorno del mese, mese, giorno della settimana. Con `enabled` a `false` l'orario è sospeso. Nei piani SaaS ogni esecuzione consuma crediti. Per raccogliere solo le novità vedi [Esecuzioni ripetute](./pipelines#esecuzioni-ripetute).

Per avviare un job da un altro sistema usa un [trigger webhook](../agents/automation#trigger-webhook).

## Metriche

Durata, risorse e righe sono disponibili per un'esecuzione (`…/tasks/{taskId}/metrics`), un job (`…/jobs/{jobId}/metrics`) e un progetto (`/projects/id/{projectId}/metrics`). Per gli ultimi due `startTime` ed `endTime` scelgono il periodo.

## Quando un'esecuzione fallisce

| Sintomo | Dove guardare |
|---|---|
| 402 su `execute` | Il saldo dei crediti o il limite del piano: vedi [Piani e prezzi](../platform/plans). |
| `UNRESOLVED_COLUMN` | Uno stage chiede una colonna che non esiste. Controlla i nomi in `as` e i prefissi. |
| Zero righe | Apri la pagina senza JavaScript. Se il contenuto manca, usa uno [stage con browser](./crawling#http-o-browser). |
| Righe con campi vuoti | Il selettore del blocco funziona, quelli dei campi no. |
