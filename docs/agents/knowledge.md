---
title: Knowledge
description: "Index documents and rows so that agents and pipelines can search them by meaning."
---

# Knowledge

A knowledge index lets an agent find the passages that matter in your documents, instead of receiving all of them. The console and the API use an index on **LlamaCloud**; pipelines can also use **Weaviate**. Both work with your organization's credential for that provider.

In the console: **Build › AI Assistant › Knowledge**.

## Fill an index

Upload a document:

```bash
curl -s https://api.webrobot.eu/api/webrobot/api/rag/ingest \
  -H "X-API-Key: $WEBROBOT_KEY" \
  -F "file=@handbook.pdf" -F "index_name=handbook"
```

Without `index_name`, the default index of your organization is used.

Or fill it from a pipeline, with one passage per row:

```yaml
- stage: rag_ingest
  args:
    - { provider: weaviate, index_name: articles, text_column: body, id_column: url }
```

`id_column` keeps a page that is read again from being stored twice.

## Search

`POST /webrobot/api/rag/query` takes a question and returns the closest passages with their source.

```json
{ "question": "How many days of notice for a return?", "indexName": "handbook", "topK": 5 }
```

In a pipeline, `rag_query` adds the passages to each row, and `rag_dedup` drops the rows already in the index: see the [stage reference](../etl/stages#knowledge-indexes).

## Index or SQL

Use an index for text you search by meaning: manuals, articles, tickets. Use [SQL on a dataset](../etl/datasets) for figures, dates and counts, where the answer must be exact.
