---
title: Quickstart
description: "Create an API key, define a pipeline, run it and query the result, in five calls."
---

# Quickstart

You will define a small pipeline that reads a practice bookshop, run it, and query the rows with SQL. The same steps can be done in the console or with the [Claude plugin](../integrations/claude-plugin).

## Before you start

You need an account (registration is by invitation: ask for one at [www.webrobot.eu](https://www.webrobot.eu)) with the role **admin** or **developer**, and an active plan. Running a job uses credits on SaaS plans.

## 1. Get an API key

In the console open **Build › Developer › API** and choose **Request New API Key**. The secret is shown once. Creating keys needs an admin.

```bash
export WEBROBOT_KEY="key_id:secret"
curl -s https://api.webrobot.eu/api/webrobot/api/auth/me -H "X-API-Key: $WEBROBOT_KEY"
```

The answer names your user, organization and role. A 401 means that the value is not in the form `key_id:secret`.

## 2. Describe the work

Save this as `books.yaml`. It holds three documents: a project, a pipeline and the job that runs it.

```yaml
kind: Project
metadata:
  name: demo-books
spec:
  description: Book listing demo
---
kind: Pipeline
metadata:
  name: demo-books-listing
  category: ref:data_engineer
spec:
  pipeline:
    - stage: wget
      args: ["https://books.toscrape.com/"]
    - stage: wgetExplore
      args: ["li.next a", 2, 1]
    - stage: flatSelect
      args:
        - "article.product_pod"
        - - { selector: "h3 a", method: "attr:title", as: title }
          - { selector: ".price_color", method: text, as: price }
          - { selector: "h3 a", method: href, as: url }
  output: { format: parquet, mode: overwrite, path: "${OUTPUT_PARQUET_PATH}" }
---
kind: Job
metadata:
  name: demo-books-job
  project: ref:demo-books
spec:
  agent: ref:demo-books-listing
```

The pipeline reads the first page and two more, then makes one row per book. [Pipeline YAML](../etl/pipelines) explains each part.

## 3. Check it and apply it

The API takes the YAML text inside a JSON body.

```bash
API=https://api.webrobot.eu/api/webrobot/api
jq -Rs '{yaml: .}' books.yaml > books.json

curl -s $API/manifest/validate -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" -d @books.json
curl -s $API/manifest/apply    -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" -d @books.json
```

`validate` saves nothing. It reports the job's references as "not found" because the project does not exist yet: that is expected. `apply` returns the id of each document and a list of `errors`, which must be empty. Applying again updates the same objects by name.

## 4. Run the job

Use the project id and the job id from the previous answer.

```bash
curl -s -X POST $API/projects/id/$PROJECT/jobs/$JOB/execute -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" -d '{}'
curl -s "$API/projects/id/$PROJECT/jobs/$JOB/executions/$EXECUTION/wait?timeoutSec=45" -H "X-API-Key: $WEBROBOT_KEY"
```

`execute` returns an execution id. `wait` answers when the run ends, or after 45 seconds: call it again until `terminal` is `true`. The final answer has the `taskId`. The first minutes may go into preparing the machines.

## 5. Query the result

```bash
curl -s $API/datasets/query/task/$TASK -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" \
  -d '{"sql": "SELECT title, price FROM {table} LIMIT 10"}'
```

`{table}` stands for the output of that run.

## Next

- [Read other kinds of pages](../etl/crawling) and [extract fields](../etl/extraction).
- [Schedule the project](../etl/jobs#schedules).
- [Give the dataset to an agent](../agents/profiles).
