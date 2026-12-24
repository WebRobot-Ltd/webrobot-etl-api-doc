---
title: Dataset e SQL
description: "Caricare un CSV, trovare l'output di un'esecuzione e interrogare i dataset con SQL in sola lettura."
---

# Dataset e SQL

I dataset di *input* sono file che carichi. Quelli di *output* li scrivono le esecuzioni. Entrambi si interrogano con SQL, da te, dai tuoi agenti e dalle tue app.

## Caricare

Nella console: **Build › Workspace › Datasets**. Con l'API invia un CSV come testo:

```bash
curl -s https://api.webrobot.eu/api/webrobot/api/datasets/upload-json \
  -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" \
  -d '{"name": "sales_2026", "filename": "sales.csv", "dataset_type": "input",
       "content": "region,month,revenue\nNorth,2026-01,1200\nSouth,2026-01,980\n"}'
```

Per file grandi o non UTF-8 invia `content_base64` al posto di `content`. La risposta contiene il `datasetId`, che un job può usare come input.

## Guardare le colonne

`GET /webrobot/api/datasets/{datasetId}/fields` restituisce nomi e tipi. In SQL usa esattamente quei nomi.

## Interrogare

**Qualunque dataset, per id.** Scrivi l'id fra parentesi quadre al posto della tabella. Puoi unirne più di uno.

```bash
curl -s https://api.webrobot.eu/api/webrobot/api/datasets/query \
  -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" \
  -d '{"sql": "SELECT region, SUM(CAST(revenue AS DOUBLE)) AS revenue FROM [1234] GROUP BY region"}'
```

**L'output di un'esecuzione.** `POST /webrobot/api/datasets/query/task/{taskId}`, con `{table}` al posto della tabella. Legge solo quell'output.

```sql
SELECT title, price FROM {table} ORDER BY price DESC LIMIT 50
```

## Cosa accetta SQL

- Una sola istruzione `SELECT` o `WITH`, in sola lettura, nel dialetto Trino.
- Niente `;`, commenti, identificatori fra virgolette o join con la virgola: scrivi `JOIN`.
- Solo dataset della tua organizzazione. Un developer o un viewer vede quelli dei progetti che può vedere.
- 1.000 righe se non indichi altro. Per averne di più, scorri a pagine con un ordine stabile: `ORDER BY id OFFSET 1000 LIMIT 1000`.

## Trovare l'output di un'esecuzione

Alla fine dell'esecuzione `wait` restituisce `taskId` e `outputDatasetId` ([Eseguire e seguire](./jobs#eseguire-e-seguire)). Più tardi usa:

- `GET …/jobs/{jobId}/latest-output` per l'ultima esecuzione riuscita di un job;
- `GET /webrobot/api/projects/latest-output?pipeline=<nome>` per una pipeline;
- `GET /webrobot/api/datasets/query/by-dataset/{datasetId}/task` per l'esecuzione che ha prodotto un dataset.

## Errori

| Risposta | Significato |
|---|---|
| 403 su una query | L'SQL non è una semplice `SELECT`, o nomina un dataset che non puoi leggere. |
| 404 | Il dataset non esiste nella tua organizzazione, o l'esecuzione non ha output. |
| 412 `NOT_INDEXED` | L'output non è stato registrato come tabella: controlla che l'esecuzione sia finita e abbia scritto righe. |
