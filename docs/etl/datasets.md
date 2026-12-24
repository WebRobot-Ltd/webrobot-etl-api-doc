---
title: Datasets and SQL
description: "Upload a CSV, find the output of a run and query datasets with read-only SQL."
---

# Datasets and SQL

*Input* datasets are files you upload. *Output* datasets are written by runs. Both can be queried with SQL, by you, by your agents and by your apps.

## Upload

In the console: **Build › Workspace › Datasets**. With the API, send a CSV as text:

```bash
curl -s https://api.webrobot.eu/api/webrobot/api/datasets/upload-json \
  -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" \
  -d '{"name": "sales_2026", "filename": "sales.csv", "dataset_type": "input",
       "content": "region,month,revenue\nNorth,2026-01,1200\nSouth,2026-01,980\n"}'
```

For large or non-UTF-8 files send `content_base64` instead of `content`. The answer has the `datasetId`, which a job can use as input.

## Look at the columns

`GET /webrobot/api/datasets/{datasetId}/fields` returns names and types. Use those exact names in SQL.

## Query

**Any dataset, by id.** Write the id in square brackets where the table goes. You can join several.

```bash
curl -s https://api.webrobot.eu/api/webrobot/api/datasets/query \
  -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" \
  -d '{"sql": "SELECT region, SUM(CAST(revenue AS DOUBLE)) AS revenue FROM [1234] GROUP BY region"}'
```

**The output of one run.** `POST /webrobot/api/datasets/query/task/{taskId}`, with `{table}` in place of the table. It reads only that output.

```sql
SELECT title, price FROM {table} ORDER BY price DESC LIMIT 50
```

## What SQL accepts

- One `SELECT` or `WITH` statement, read-only, with the Trino dialect.
- No `;`, no comments, no quoted identifiers, no comma joins: write `JOIN`.
- Only datasets of your organization. A developer or a viewer sees those of the projects they can see.
- 1,000 rows by default. For more, page with a stable order: `ORDER BY id OFFSET 1000 LIMIT 1000`.

## Find the output of a run

`wait` returns `taskId` and `outputDatasetId` when the run ends ([Run and follow](./jobs#run-and-follow)). Later, use:

- `GET …/jobs/{jobId}/latest-output` for the last good run of a job;
- `GET /webrobot/api/projects/latest-output?pipeline=<name>` for a pipeline;
- `GET /webrobot/api/datasets/query/by-dataset/{datasetId}/task` for the run that made a dataset.

## Errors

| Answer | Meaning |
|---|---|
| 403 on a query | The SQL is not a plain `SELECT`, or it names a dataset you may not read. |
| 404 | The dataset does not exist in your organization, or the run has no output. |
| 412 `NOT_INDEXED` | The output could not be registered as a table: check that the run completed and wrote rows. |
