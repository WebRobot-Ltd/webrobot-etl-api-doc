---
title: Esempi di pipeline
description: "Pipeline complete da cui partire: confronto prezzi, monitoraggio di notizie, documenti e arricchimento con dati pubblici."
---

# Esempi di pipeline

Ogni esempio è una pipeline completa. Sostituisci gli indirizzi `.example` e i selettori con quelli delle tue sorgenti, dopo aver verificato [cosa si può raccogliere](./crawling#cosa-si-puo-raccogliere).

## Un catalogo con le pagine di dettaglio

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

## Confronto prezzi per EAN

Il tuo catalogo è il dataset di input, con le colonne `ean`, `name` e `price`.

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

## Articoli nuovi ogni giorno

Da eseguire con un [orario giornaliero](./jobs#orari): ogni esecuzione tiene solo gli articoli mai visti.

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

## Testo di documenti PDF

Il dataset di input ha una colonna `url` con gli indirizzi dei documenti.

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

## Luoghi con dati pubblici

Il dataset di input ha una colonna `address`. Gli stage fanno parte del [plugin di arricchimento](./stages#plugin-di-arricchimento).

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

## Copiare una tabella nel tuo database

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

La password è leggibile da chiunque possa aprire la pipeline: usa un utente del database che possa scrivere solo su questa tabella.

## Altri lavori

- Addestrare un classificatore sul risultato: [Fine-tuning](../models/fine-tuning).
- Far scrivere un report a un agente: [Profili degli agenti](../agents/profiles).
- Mostrarlo ai clienti: [App Builder](../app-builder/).
