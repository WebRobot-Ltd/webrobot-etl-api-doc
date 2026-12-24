---
title: Stage reference
description: "The stages of a WebRobot pipeline: arguments, meaning and an example of each."
outline: [2, 3]
# Generated from data/stages.yaml: npm run stages
---

# Stage reference

A stage is one step of a [pipeline](./pipelines). Arguments are **positional**: `args` is always a list, in the order shown here. A `?` marks an optional argument; to set a later one, fill the earlier ones too.

This page covers the stages in general use. The list enabled for your organization, plugins included, is in the console's Pipeline Designer and in the API: `GET /webrobot/api/catalog/stages`. Names ignore case and underscores: `wgetExplore` and `wget_explore` are the same stage.

Connection details in the examples are placeholders. Data you read or write must be yours, or public and open to automated access.

## Fetching pages

### wget

Fetch a URL over HTTP: a literal URL or a `$column` (default `$url`). HTML, PDF, DOCX and XLSX are parsed into a document that extraction stages can read.

Arguments: `url?`

```yaml
- stage: wget
  args:
    - $url
```

### visit

Fetch a URL in a browser, for pages that need JavaScript.

Arguments: `url?`

```yaml
- stage: visit
  args:
    - $url
```

### fetch

Open a page in a browser and run a list of actions on it before the extraction.

Arguments: `url, options?`

```yaml
- stage: fetch
  args:
    - https://shop.example/list
    - actions:
        - action: click
          params:
            selector: "#accept"
        - action: wait_for_selector
          params:
            selector: .result
            timeout: 10000
```

### resilientFetch

HTTP first; a browser only when the plain response has no usable content. A page that cannot be read becomes an empty document and the job goes on.

Arguments: `url?`

```yaml
- stage: resilientFetch
  args:
    - $url
```

### urlList

Start from a list of URLs, one row each, in the column `result_link`. Duplicates are dropped; at most 2,000 rows.

Arguments: `urls`

```yaml
- stage: urlList
  args:
    - - https://books.toscrape.com/catalogue/page-1.html
      - https://books.toscrape.com/catalogue/page-2.html
```

### wgetExplore

Follow links from page to page over HTTP (pagination, sub-sections). `depth` 4 reads the first page plus four more.

Arguments: `selector, depth?, maxLinks?`

```yaml
- stage: wgetExplore
  args:
    - li.next a
    - 4
    - 1
```

### explore

Breadth-first link discovery.

Arguments: `selector, depth?`

```yaml
- stage: explore
  args:
    - a.category-link
    - 2
```

### visitExplore

Like `wgetExplore`, in a browser.

Arguments: `selector, depth?`

```yaml
- stage: visitExplore
  args:
    - li.next a
    - 2
```

### resilientExplore

Like `wgetExplore`, with the fetch policy of `resilientFetch`.

Arguments: `selector, depth?, maxLinks?`

```yaml
- stage: resilientExplore
  args:
    - li.next a
    - 3
```

### visitPaginate

Open a page in a browser and click “next” until `limit`.

Arguments: `url, nextSelector, limit?`

```yaml
- stage: visitPaginate
  args:
    - https://shop.example/list
    - button.next
    - 5
```

### wgetJoin

Follow a link from each row over HTTP and keep the row's columns next to the new document. `joinType` is `Inner` or `LeftOuter` (default).

Arguments: `selector, joinType?`

```yaml
- stage: wgetJoin
  args:
    - article.product_pod h3 a
    - LeftOuter
```

### join

Follow the links of each row over HTTP.

Arguments: `selector, joinType?`

```yaml
- stage: join
  args:
    - a.product-link
    - LeftOuter
```

### visitJoin

Like `wgetJoin`, in a browser.

Arguments: `selector, joinType?`

```yaml
- stage: visitJoin
  args:
    - a.product-link
    - LeftOuter
```

### resilientJoin

Like `wgetJoin`, with the fetch policy of `resilientFetch`.

Arguments: `selector, joinType?, limit?`

```yaml
- stage: resilientJoin
  args:
    - article.product_pod h3 a
    - LeftOuter
    - 20
```

### repartition

Spread the rows over N Spark partitions, so that the next fetches run in parallel.

Arguments: `partitions?`

```yaml
- stage: repartition
  args:
    - 8
```

## Extraction with selectors

### extract

Add one column per extractor, from the page of the row.

Arguments: `extractor…`

```yaml
- stage: extract
  args:
    - selector: h1
      method: text
      as: title
    - selector: .price
      method: price
      as: price
```

### flatSelect

One row per element that matches the segment; the field selectors are relative to it.

Arguments: `segmentSelector, extractors`

```yaml
- stage: flatSelect
  args:
    - article.product_pod
    - - selector: h3 a
        method: attr:title
        as: title
      - selector: .price_color
        method: text
        as: price
```

### parallelSelect

Zip parallel lists by position: row *i* takes the *i*-th match of each selector. For pages where the fields of a record have no common container.

Arguments: `fields, container?`

```yaml
- stage: parallelSelect
  args:
    - - selector: .author
        method: text
        as: author
      - selector: .comment
        method: text
        as: comment
```

## Extraction with a language model

These stages call a language model and use tokens. Prefer selectors when the page structure is stable.

### iextract

Extract several fields from a block of text or HTML. Name each output with `(field: name)`; columns are `prefix` + name.

Arguments: `source, prompt, prefix?`

```yaml
- stage: iextract
  args:
    - selector: body
      method: code
    - "Extract the title (field: title) and the price as a number (field: price)"
    - p_
```

### intelligentFlatSelect

Find the repeated block from a description and extract one row per block.

Arguments: `segmentPrompt, extractionPrompt, prefix?`

```yaml
- stage: intelligentFlatSelect
  args:
    - each comment of the thread
    - author as author, comment text as text
    - c_
```

### intelligentExtract

Ask a question about one column and write the answer in another.

Arguments: `inputField, query, outputField`

```yaml
- stage: intelligentExtract
  args:
    - description
    - Extract brand and model
    - llm_json
```

### intelligentWgetExplore

`wgetExplore` with the selector inferred from a description.

Arguments: `prompt, depth?, maxLinks?`

```yaml
- stage: intelligentWgetExplore
  args:
    - next page link
    - 3
```

### intelligentWgetJoin

`wgetJoin` with the selector inferred from a description.

Arguments: `prompt, limit?`

```yaml
- stage: intelligentWgetJoin
  args:
    - product detail link
    - 20
```

### intelligentExplore

`explore` with the selector inferred from a description.

Arguments: `prompt, depth?, maxLinks?`

```yaml
- stage: intelligentExplore
  args:
    - category links
    - 2
```

### intelligentJoin

`visitJoin` with the selector inferred from a description.

Arguments: `prompt, limit?`

```yaml
- stage: intelligentJoin
  args:
    - product detail link
    - 20
```

## Shaping and combining rows

### sql_query

Spark SQL on the current rows, visible as `df`. Put it after the last fetch: it keeps only the selected columns, not the fetched pages.

Arguments: `sql`

```yaml
- stage: sql_query
  args:
    - SELECT title, CAST(price AS DOUBLE) AS price FROM df WHERE price IS NOT NULL
```

### dedup

Remove duplicates by key columns; with no arguments, identical rows.

Arguments: `column…`

```yaml
- stage: dedup
  args:
    - sku
    - source
```

### dedup_seen

Keep only rows not seen in earlier runs, or seen with an older `version`. Used for monitoring jobs.

Arguments: `config`

```yaml
- stage: dedup_seen
  args:
    - key: url
      version: updated_at
```

### priceNormalize

Turn price text into `price_numeric` and `price_currency`.

Arguments: `currency?`

```yaml
- stage: priceNormalize
  args:
    - EUR
```

### propertyNormalize

Compute `area_sqm` and `price_per_sqm` for real-estate listings.

Arguments: none

```yaml
- stage: propertyNormalize
```

### filter_country

Keep the rows of the listed countries.

Arguments: `code…`

```yaml
- stage: filter_country
  args:
    - IT
    - FR
```

### store

Keep the current rows under a label.

Arguments: `label`

```yaml
- stage: store
  args:
    - source_a
```

### reset

Start again from an empty dataset.

Arguments: none

```yaml
- stage: reset
```

### union_with

Add the rows stored under one or more labels.

Arguments: `label…`

```yaml
- stage: union_with
  args:
    - source_a
    - source_b
```

### unionByName

Add rows from files, aligning columns by name.

Arguments: `source…`

```yaml
- stage: unionByName
  args:
    - format: parquet
      path: s3a://my-bucket/previous/
```

### intersectByName

Keep the rows also present in the files.

Arguments: `source…`

```yaml
- stage: intersectByName
  args:
    - format: parquet
      path: s3a://my-bucket/active/
```

### exceptByName

Remove the rows present in the files.

Arguments: `source…`

```yaml
- stage: exceptByName
  args:
    - format: parquet
      path: s3a://my-bucket/excluded/
```

### joinWithByName

Join with a file on key columns: `inner` (default), `left`, `right` or `full`.

Arguments: `source, keys, joinType?`

```yaml
- stage: joinWithByName
  args:
    - format: parquet
      path: s3a://my-bucket/catalogue/
    - - sku
    - left
```

### cache

Keep the current rows in memory.

Arguments: none

```yaml
- stage: cache
```

### echo

Debugging aid: writes the message in the `_echo` column.

Arguments: `message?`

```yaml
- stage: echo
  args:
    - checkpoint
```

## Reading files and databases

### load_csv

Read a CSV. `${INPUT_CSV_PATH}` is the input dataset of the job.

Arguments: `path or options`

```yaml
- stage: load_csv
  args:
    - path: ${INPUT_CSV_PATH}
      header: "true"
```

### load_parquet

Read Parquet.

Arguments: `options`

```yaml
- stage: load_parquet
  args:
    - path: s3a://my-bucket/events/
```

### load_json

Read JSON, one object per line or multi-line.

Arguments: `options`

```yaml
- stage: load_json
  args:
    - path: s3a://my-bucket/events.jsonl
      multiline: false
```

### load_avro

Read Avro.

Arguments: `path or options`

```yaml
- stage: load_avro
  args:
    - s3a://my-bucket/data.avro
```

### load_xml

Read XML, one row per `rowTag`.

Arguments: `options`

```yaml
- stage: load_xml
  args:
    - path: s3a://my-bucket/feed.xml
      rowTag: item
```

### load_union

Read several files and stack them by column name.

Arguments: `source…`

```yaml
- stage: load_union
  args:
    - format: csv
      path: s3a://my-bucket/a.csv
      options:
        header: "true"
    - format: parquet
      path: s3a://my-bucket/b/
```

### load_delta

Read a Delta Lake table.

Arguments: `path or options`

```yaml
- stage: load_delta
  args:
    - s3a://my-bucket/delta/
```

### load_iceberg

Read an Apache Iceberg table.

Arguments: `table or options`

```yaml
- stage: load_iceberg
  args:
    - catalog.db.table
```

### load_postgres

Read a PostgreSQL table (default port 5432).

Arguments: `options`

```yaml
- stage: load_postgres
  args:
    - host: db.example.com
      database: shop
      dbtable: public.orders
      user: reader
      password: <password>
```

### load_mysql

Read a MySQL table (default port 3306).

Arguments: `options`

```yaml
- stage: load_mysql
  args:
    - host: db.example.com
      database: shop
      dbtable: orders
      user: reader
      password: <password>
```

### load_db

Read any database with a JDBC driver.

Arguments: `options`

```yaml
- stage: load_db
  args:
    - url: jdbc:postgresql://db.example.com:5432/shop
      dbtable: public.orders
      user: reader
      password: <password>
```

### load_mongodb

Read a MongoDB collection.

Arguments: `options`

```yaml
- stage: load_mongodb
  args:
    - uri: mongodb://db.example.com:27017
      database: shop
      collection: products
```

### load_cassandra

Read a Cassandra table.

Arguments: `options`

```yaml
- stage: load_cassandra
  args:
    - keyspace: shop
      table: events
```

### load_elasticsearch

Read an Elasticsearch index.

Arguments: `options`

```yaml
- stage: load_elasticsearch
  args:
    - path: articles
      es.nodes: search.example.com
```

### load_bigquery

Read a BigQuery table.

Arguments: `table or options`

```yaml
- stage: load_bigquery
  args:
    - project.dataset.table
```

### load_athena

Read an Amazon Athena table over JDBC.

Arguments: `options`

```yaml
- stage: load_athena
  args:
    - url: jdbc:awsathena://athena.eu-west-1.amazonaws.com:443
      dbtable: shop.orders
```

### load_kafka

Read a Kafka topic.

Arguments: `options`

```yaml
- stage: load_kafka
  args:
    - kafka.bootstrap.servers: broker.example.com:9092
      subscribe: events
```

## Writing to other systems

The output dataset of a run is written by the `output` block, not by these stages. Use them to send a copy elsewhere; the rows go on to the next stage.

### save_csv

Write CSV.

Arguments: `path, mode?`

```yaml
- stage: save_csv
  args:
    - s3a://my-bucket/out/
    - overwrite
```

### save_parquet

Write Parquet. The same options hold for `save_json`, `save_avro` and `save_delta`.

Arguments: `options`

```yaml
- stage: save_parquet
  args:
    - path: s3a://my-bucket/orders/
      mode: append
      partitionBy: day
```

### save_json

Write JSON, one row per line.

Arguments: `options`

```yaml
- stage: save_json
  args:
    - path: s3a://my-bucket/events/
      mode: append
```

### save_avro

Write Avro.

Arguments: `options`

```yaml
- stage: save_avro
  args:
    - path: s3a://my-bucket/avro/
      mode: overwrite
```

### save_xml

Write XML.

Arguments: `options`

```yaml
- stage: save_xml
  args:
    - path: s3a://my-bucket/feed/
      rowTag: item
```

### save_delta

Write a Delta Lake table.

Arguments: `options`

```yaml
- stage: save_delta
  args:
    - path: s3a://my-bucket/articles
      mode: append
```

### save_iceberg

Write an Apache Iceberg table.

Arguments: `options`

```yaml
- stage: save_iceberg
  args:
    - path: catalog.db.events
      mode: append
```

### save_postgres

Write to a PostgreSQL table.

Arguments: `options`

```yaml
- stage: save_postgres
  args:
    - host: db.example.com
      database: shop
      dbtable: public.leads
      user: writer
      password: <password>
      mode: append
```

### save_mysql

Write to a MySQL table.

Arguments: `options`

```yaml
- stage: save_mysql
  args:
    - host: db.example.com
      database: shop
      dbtable: leads
      user: writer
      password: <password>
      mode: append
```

### save_mysql_upsert

Insert or update rows by key. The table needs a UNIQUE constraint on `key_columns`.

Arguments: `options`

```yaml
- stage: save_mysql_upsert
  args:
    - host: db.example.com
      database: shop
      dbtable: prices
      user: writer
      password: <password>
      key_columns: sku,shop
```

### save_db

Write to any database with a JDBC driver.

Arguments: `options`

```yaml
- stage: save_db
  args:
    - url: jdbc:postgresql://db.example.com:5432/shop
      dbtable: public.events
      user: writer
      password: <password>
```

### save_mongodb

Write to a MongoDB collection.

Arguments: `options`

```yaml
- stage: save_mongodb
  args:
    - connection.uri: mongodb://db.example.com:27017
      database: shop
      collection: leads
      mode: append
```

### save_cassandra

Write to a Cassandra table.

Arguments: `options`

```yaml
- stage: save_cassandra
  args:
    - keyspace: shop
      table: events
      mode: append
```

### save_elasticsearch

Write to an Elasticsearch index.

Arguments: `options`

```yaml
- stage: save_elasticsearch
  args:
    - path: articles
      es.nodes: search.example.com
      mode: append
```

### save_bigquery

Write to a BigQuery table.

Arguments: `options`

```yaml
- stage: save_bigquery
  args:
    - table: project.dataset.events
      mode: append
      writeMethod: direct
```

### save_kafka

Publish rows to a Kafka topic; needs a `value` column.

Arguments: `options`

```yaml
- stage: save_kafka
  args:
    - kafka.bootstrap.servers: broker.example.com:9092
      topic: events
```

### downloadMedia

Store the file behind a URL column. Adds `media_path` and `media_status`. With `license` and `allow`, only files with a matching licence are stored.

Arguments: `config`

```yaml
- stage: downloadMedia
  args:
    - url: audio_url
      license: license
      allow: cc0|public domain
      types: audio/
      maxMB: 80
      dir: media/audio
```

## Search and social APIs

### socialAPI

JSON from an official social or financial API, with your own token.

Arguments: `config`

### youtubeComments

Comments of YouTube videos, through the official Data API and your key.

Arguments: `config`

```yaml
- stage: youtubeComments
  args:
    - channels:
        - "@ChannelHandle"
      days: 30
```

### facebookComments

Posts and comments of Pages whose owner connected them, through the official Graph API.

Arguments: `config`

```yaml
- stage: facebookComments
  args:
    - pages:
        - <pageId>
      days: 30
```

### instagramComments

Media and comments of professional accounts whose owner connected them, through the official Graph API.

Arguments: `config`

```yaml
- stage: instagramComments
  args:
    - accounts:
        - <accountId>
      days: 30
```

### webSearch

Web search through Google's official Custom Search API, with your own API key and engine id. One row per result: `result_title`, `result_link`, `result_snippet`.

Arguments: `config`

```yaml
- stage: webSearch
  args:
    - query: renewable energy tenders
      num_results: 20
      lang: lang_en
```

### searchEngine

Search a product by EAN through the official API of the search provider, with your own key.

Arguments: `config`

```yaml
- stage: searchEngine
  args:
    - provider: google
      ean: $ean
      num_results: 10
```

## Enrichment plugin

These stages belong to the enrichment plugin and work when it is enabled for your organization. The stage list in the console shows which ones you have, including others not listed here.

### httpSource

Read a JSON API (GET or POST, paged with `{page}`) or an open-data CSV, also zipped, described in the YAML. Each field is a regular expression with one capture group; `record` splits the response into rows.

Arguments: `config`

```yaml
- stage: httpSource
  args:
    - url: https://api.example.com/items?page={page}
      pages: 5
      record: \{"id":.*?\}
      fields:
        id: '"id":"([^"]+)"'
```

### geocode

Coordinates of an address (OpenStreetMap Nominatim).

Arguments: `column?, prefix?`

```yaml
- stage: geocode
  args:
    - address
    - geo_
```

### overpass

Count OpenStreetMap features around a point.

Arguments: `config`

```yaml
- stage: overpass
  args:
    - lat: geo_lat
      lon: geo_lon
      tag: amenity=hospital
      radius: "1000"
      out: hospitals
```

### openMeteo

Current weather at a point.

Arguments: `latColumn?, lonColumn?`

```yaml
- stage: openMeteo
  args:
    - geo_lat
    - geo_lon
```

### satelliteIndices

Satellite indices for a square around a point, one row per pass.

Arguments: `lat?, lon?, buffer?, from?, to?, maxCloud?, maxPasses?`

```yaml
- stage: satelliteIndices
  args:
    - lat
    - lon
    - 250
    - 365d
    - today
    - 40
```

### floodLandslideHazard

Flood and landslide hazard in Italy (ISPRA).

Arguments: `lat?, lon?, radius?`

```yaml
- stage: floodLandslideHazard
  args:
    - lat
    - lon
    - 100
```

### countryInfo

Region, income group and capital of a country.

Arguments: `column?`

```yaml
- stage: countryInfo
  args:
    - country
```

### worldBank

Add World Bank indicators to each row by country code.

Arguments: `config`

```yaml
- stage: worldBank
  args:
    - on: country
      indicators: SP.POP.TOTL,NY.GDP.PCAP.CD
```

### eurostat

Add a Eurostat value to each row by NUTS code.

Arguments: `column?, dataset, outColumn?, filter?`

```yaml
- stage: eurostat
  args:
    - geo
    - nama_10r_2gdp
    - gdp
    - "&unit=MIO_EUR"
```

### istat

Add an ISTAT value to each row by territory code.

Arguments: `column?, flow, keyTemplate?, outColumn?`

```yaml
- stage: istat
  args:
    - territory
    - 22_289
    - A.{code}.JAN.99.9
    - population
```

### oecd

Add an OECD value to each row by country code.

Arguments: `column?, flow, keyTemplate?, outColumn?`

```yaml
- stage: oecd
  args:
    - country
    - OECD.SDD.STES,DSD_STES@DF_FINMARK,4.0
    - "{code}.M.IRSTCI....."
    - short_rate
```

### bancaItalia

Add a Bank of Italy series value to each row.

Arguments: `column?, flow, keyTemplate?, outColumn?`

```yaml
- stage: bancaItalia
  args:
    - key
    - BIP_PUB__BPM6
    - M.{code}....
    - bop
```

### fred

FRED series at the date of the row. Needs your FRED key.

Arguments: `series, dateColumn?, outColumn?`

```yaml
- stage: fred
  args:
    - GDPC1
    - date
    - gdp
```

### frankfurter

Exchange rate of the day (European Central Bank reference rates).

Arguments: `dateColumn?, base?, target?`

```yaml
- stage: frankfurter
  args:
    - date
    - EUR
    - USD
```

### gleif

Legal Entity Identifier of a company.

Arguments: `config`

```yaml
- stage: gleif
  args:
    - on: company
```

### landRegistry

Sold prices in England and Wales by postcode (HM Land Registry).

Arguments: `postcodeColumn?, limit?`

```yaml
- stage: landRegistry
  args:
    - postcode
    - 100
```

### gdelt

Tone or volume of world news on a query, over time.

Arguments: `query, days?, mode?, outColumn?`

```yaml
- stage: gdelt
  args:
    - renewable energy
    - 180
    - timelinetone
    - tone
```

## Text analysis and clustering

### sentiment

Sentiment and named entities of a text column, with a language model. In a multi-source pipeline, run it inside each source.

Arguments: `textColumn?`

```yaml
- stage: sentiment
  args:
    - message
```

### aggregatesentiment

Sum sentiment and count rows by group.

Arguments: `groupColumn?`

```yaml
- stage: aggregatesentiment
  args:
    - country
```

### avg_sentiment_by_key

Average sentiment by group.

Arguments: `groupColumn?`

```yaml
- stage: avg_sentiment_by_key
  args:
    - country
```

### sentiment_monthly

Sentiment aggregated by month.

Arguments: `textColumn?`

```yaml
- stage: sentiment_monthly
  args:
    - message
```

### propertyClusterML

Group rows with K-means or a Gaussian mixture.

Arguments: `config?`

```yaml
- stage: propertyClusterML
  args:
    - algorithm: gmm
      k: 4
      features:
        - price_per_sqm
        - area_sqm
```

### imageMatchVerify

After a `match` block, check with images that the matched products are the same.

Arguments: none

```yaml
- stage: imageMatchVerify
```

## Knowledge indexes

### rag_ingest

Add the rows to an index on LlamaCloud or Weaviate, with your credential.

Arguments: `config`

```yaml
- stage: rag_ingest
  args:
    - provider: weaviate
      index_name: articles
      text_column: body
      id_column: url
```

### rag_query

For each row, search the index and add the best passages as JSON.

Arguments: `config`

```yaml
- stage: rag_query
  args:
    - provider: weaviate
      index_name: articles
      question_column: summary
      top_k: 5
```

### rag_dedup

Drop or tag rows that are already in the index.

Arguments: `config`

```yaml
- stage: rag_dedup
  args:
    - provider: weaviate
      index_name: articles
      text_column: body
      similarity_threshold: 0.95
```

### rag_index_stats

One row with the state of the index.

Arguments: `config`

```yaml
- stage: rag_index_stats
  args:
    - provider: weaviate
      index_name: articles
```
