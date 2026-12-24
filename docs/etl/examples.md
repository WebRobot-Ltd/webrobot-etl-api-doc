---
title: Pipeline examples
description: "Complete pipelines to start from: price comparison, news monitoring, documents and enrichment with public data."
---

# Pipeline examples

Each example is a complete pipeline. Replace the `.example` addresses and the selectors with those of your sources, after checking [what you may collect](./crawling#what-you-may-collect).

## A catalogue with detail pages

```yaml
pipeline:
  - stage: wget
    args: ["https://books.toscrape.com/"]
  - stage: wgetExplore
    args: ["li.next a", 4, 1]
  - stage: flatSelect
    args:
      - "article.product_pod"
      - - { selector: "h3 a", method: "attr:title", as: title }
        - { selector: "h3 a", method: href, as: url }
  - stage: wgetJoin
    args: ["$url"]
  - stage: extract
    args:
      - { selector: ".price_color", method: price, as: price }
      - { selector: "#product_description + p", method: text, as: description }
output: { format: parquet, mode: overwrite, path: "${OUTPUT_PARQUET_PATH}" }
```

## Price comparison by EAN

Your catalogue is the input dataset, with the columns `ean`, `name` and `price`.

```yaml
sources:
  mine:
    pipeline:
      - stage: load_csv
        args: [{ path: "${INPUT_CSV_PATH}", header: "true" }]
  shop_a:
    pipeline:
      - stage: wget
        args: ["https://shop-a.example/category/lamps"]
      - stage: flatSelect
        args:
          - ".product"
          - - { selector: "[data-ean]", method: "attr:data-ean", as: ean }
            - { selector: ".name", method: text, as: name }
            - { selector: ".price", method: text, as: price }
pipeline:
  - stage: sql_query
    args: ["SELECT source, ean, name, price FROM df WHERE ean IS NOT NULL"]
match: { key: ean, collect: [name, price], min_sources: 2 }
output: { format: parquet, mode: overwrite, path: "${OUTPUT_PARQUET_PATH}" }
```

## New articles every day

Run it with a [daily schedule](./jobs#schedules): each run keeps only the articles it has not seen.

```yaml
metadata: { dedup_key: url }
pipeline:
  - stage: wget
    args: ["https://news.example/economy"]
  - stage: flatSelect
    args:
      - "article"
      - - { selector: "h2 a", method: text, as: title }
        - { selector: "h2 a", method: href, as: url }
  - stage: wgetJoin
    args: ["$url"]
  - stage: extract
    args:
      - { selector: body, method: boilerPipe, as: body }
output: { format: parquet, mode: overwrite, path: "${OUTPUT_PARQUET_PATH}" }
```

## Text of PDF documents

The input dataset has a column `url` with the addresses of the documents.

```yaml
pipeline:
  - stage: load_csv
    args: [{ path: "${INPUT_CSV_PATH}", header: "true" }]
  - stage: wget
    args: ["$url"]
  - stage: extract
    args:
      - { selector: body, method: text, as: document_text }
output: { format: parquet, mode: overwrite, path: "${OUTPUT_PARQUET_PATH}" }
```

## Places with public data

The input dataset has a column `address`. The stages belong to the [enrichment plugin](./stages#enrichment-plugin).

```yaml
pipeline:
  - stage: load_csv
    args: [{ path: "${INPUT_CSV_PATH}", header: "true" }]
  - stage: geocode
    args: ["address", "geo_"]
  - stage: overpass
    args: [{ lat: geo_lat, lon: geo_lon, tag: "amenity=school", radius: "1000", out: schools }]
output: { format: parquet, mode: overwrite, path: "${OUTPUT_PARQUET_PATH}" }
```

## Copy a table to your database

```yaml
pipeline:
  - stage: load_csv
    args: [{ path: "${INPUT_CSV_PATH}", header: "true" }]
  - stage: save_postgres
    args:
      - host: db.example.com
        database: shop
        dbtable: public.products
        user: writer
        password: "<password>"
        mode: append
output: { format: parquet, mode: overwrite, path: "${OUTPUT_PARQUET_PATH}" }
```

The password is readable by anyone who can open the pipeline: use a database user that can write only to this table.

## Other work

- Train a classifier on the result: [Fine-tuning](../models/fine-tuning).
- Have an agent write a report on it: [Agent profiles](../agents/profiles).
- Show it to customers: [App Builder](../app-builder/).
