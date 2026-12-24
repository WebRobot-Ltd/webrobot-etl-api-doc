---
title: Elenco degli stage
description: "Gli stage di una pipeline WebRobot: argomenti, significato e un esempio per ognuno."
outline: [2, 3]
# Generated from data/stages.yaml: npm run stages
---

# Elenco degli stage

Uno stage è un passo di una [pipeline](./pipelines). Gli argomenti sono **posizionali**: `args` è sempre una lista, nell'ordine mostrato qui. Il `?` indica un argomento facoltativo; per impostarne uno successivo vanno riempiti anche i precedenti.

Questa pagina copre gli stage di uso generale. L'elenco abilitato per la tua organizzazione, plugin compresi, è nel Pipeline Designer della console e nell'API: `GET /webrobot/api/catalog/stages`. Maiuscole e trattini bassi nei nomi non contano: `wgetExplore` e `wget_explore` sono lo stesso stage.

I dati di connessione negli esempi sono segnaposto. I dati che leggi o scrivi devono essere tuoi, oppure pubblici e aperti all'accesso automatico.

## Lettura delle pagine

### wget

Legge un URL via HTTP: un URL scritto per esteso o una `$colonna` (default `$url`). HTML, PDF, DOCX e XLSX diventano un documento leggibile dagli stage di estrazione.

Argomenti: `url?`

```yaml
- stage: wget
  args:
    - $url
```

### visit

Legge un URL in un browser, per le pagine che richiedono JavaScript.

Argomenti: `url?`

```yaml
- stage: visit
  args:
    - $url
```

### fetch

Apre una pagina in un browser ed esegue una lista di azioni prima dell'estrazione.

Argomenti: `url, options?`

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

Prima HTTP; il browser solo quando la risposta semplice non ha contenuto utile. Una pagina non leggibile diventa un documento vuoto e il job prosegue.

Argomenti: `url?`

```yaml
- stage: resilientFetch
  args:
    - $url
```

### urlList

Parte da una lista di URL, una riga ciascuno, nella colonna `result_link`. I duplicati vengono tolti; al massimo 2.000 righe.

Argomenti: `urls`

```yaml
- stage: urlList
  args:
    - - https://books.toscrape.com/catalogue/page-1.html
      - https://books.toscrape.com/catalogue/page-2.html
```

### wgetExplore

Segue i link di pagina in pagina via HTTP (paginazione, sottosezioni). `depth` 4 legge la prima pagina più altre quattro.

Argomenti: `selector, depth?, maxLinks?`

```yaml
- stage: wgetExplore
  args:
    - li.next a
    - 4
    - 1
```

### explore

Scoperta dei link in ampiezza.

Argomenti: `selector, depth?`

```yaml
- stage: explore
  args:
    - a.category-link
    - 2
```

### visitExplore

Come `wgetExplore`, in un browser.

Argomenti: `selector, depth?`

```yaml
- stage: visitExplore
  args:
    - li.next a
    - 2
```

### resilientExplore

Come `wgetExplore`, con la modalità di lettura di `resilientFetch`.

Argomenti: `selector, depth?, maxLinks?`

```yaml
- stage: resilientExplore
  args:
    - li.next a
    - 3
```

### visitPaginate

Apre una pagina in un browser e clicca “avanti” fino a `limit`.

Argomenti: `url, nextSelector, limit?`

```yaml
- stage: visitPaginate
  args:
    - https://shop.example/list
    - button.next
    - 5
```

### wgetJoin

Segue un link da ogni riga via HTTP e tiene le colonne della riga accanto al nuovo documento. `joinType` è `Inner` o `LeftOuter` (default).

Argomenti: `selector, joinType?`

```yaml
- stage: wgetJoin
  args:
    - article.product_pod h3 a
    - LeftOuter
```

### join

Segue i link di ogni riga via HTTP.

Argomenti: `selector, joinType?`

```yaml
- stage: join
  args:
    - a.product-link
    - LeftOuter
```

### visitJoin

Come `wgetJoin`, in un browser.

Argomenti: `selector, joinType?`

```yaml
- stage: visitJoin
  args:
    - a.product-link
    - LeftOuter
```

### resilientJoin

Come `wgetJoin`, con la modalità di lettura di `resilientFetch`.

Argomenti: `selector, joinType?, limit?`

```yaml
- stage: resilientJoin
  args:
    - article.product_pod h3 a
    - LeftOuter
    - 20
```

### repartition

Distribuisce le righe su N partizioni Spark, così le letture successive girano in parallelo.

Argomenti: `partitions?`

```yaml
- stage: repartition
  args:
    - 8
```

## Estrazione con selettori

### extract

Aggiunge una colonna per estrattore, dalla pagina della riga.

Argomenti: `extractor…`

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

Una riga per ogni elemento che corrisponde al segmento; i selettori dei campi sono relativi a esso.

Argomenti: `segmentSelector, extractors`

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

Unisce liste parallele per posizione: la riga *i* prende l'*i*-esimo elemento di ogni selettore. Per le pagine in cui i campi di un record non hanno un contenitore comune.

Argomenti: `fields, container?`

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

## Estrazione con un modello linguistico

Questi stage chiamano un modello linguistico e consumano token. Con una struttura di pagina stabile conviene usare i selettori.

### iextract

Estrae più campi da un blocco di testo o HTML. Dai un nome a ogni campo con `(field: nome)`; le colonne sono `prefix` + nome.

Argomenti: `source, prompt, prefix?`

```yaml
- stage: iextract
  args:
    - selector: body
      method: code
    - "Extract the title (field: title) and the price as a number (field: price)"
    - p_
```

### intelligentFlatSelect

Trova il blocco ripetuto a partire da una descrizione ed estrae una riga per blocco.

Argomenti: `segmentPrompt, extractionPrompt, prefix?`

```yaml
- stage: intelligentFlatSelect
  args:
    - each comment of the thread
    - author as author, comment text as text
    - c_
```

### intelligentExtract

Fa una domanda su una colonna e scrive la risposta in un'altra.

Argomenti: `inputField, query, outputField`

```yaml
- stage: intelligentExtract
  args:
    - description
    - Extract brand and model
    - llm_json
```

### intelligentWgetExplore

`wgetExplore` con il selettore ricavato da una descrizione.

Argomenti: `prompt, depth?, maxLinks?`

```yaml
- stage: intelligentWgetExplore
  args:
    - next page link
    - 3
```

### intelligentWgetJoin

`wgetJoin` con il selettore ricavato da una descrizione.

Argomenti: `prompt, limit?`

```yaml
- stage: intelligentWgetJoin
  args:
    - product detail link
    - 20
```

### intelligentExplore

`explore` con il selettore ricavato da una descrizione.

Argomenti: `prompt, depth?, maxLinks?`

```yaml
- stage: intelligentExplore
  args:
    - category links
    - 2
```

### intelligentJoin

`visitJoin` con il selettore ricavato da una descrizione.

Argomenti: `prompt, limit?`

```yaml
- stage: intelligentJoin
  args:
    - product detail link
    - 20
```

## Trasformare e combinare le righe

### sql_query

Spark SQL sulle righe correnti, visibili come `df`. Va messo dopo l'ultima lettura: tiene solo le colonne selezionate, non le pagine lette.

Argomenti: `sql`

```yaml
- stage: sql_query
  args:
    - SELECT title, CAST(price AS DOUBLE) AS price FROM df WHERE price IS NOT NULL
```

### dedup

Toglie i duplicati per colonne chiave; senza argomenti, le righe identiche.

Argomenti: `column…`

```yaml
- stage: dedup
  args:
    - sku
    - source
```

### dedup_seen

Tiene solo le righe mai viste nelle esecuzioni precedenti, o viste con una `version` più vecchia. Serve ai job di monitoraggio.

Argomenti: `config`

```yaml
- stage: dedup_seen
  args:
    - key: url
      version: updated_at
```

### priceNormalize

Trasforma il testo di un prezzo in `price_numeric` e `price_currency`.

Argomenti: `currency?`

```yaml
- stage: priceNormalize
  args:
    - EUR
```

### propertyNormalize

Calcola `area_sqm` e `price_per_sqm` per gli annunci immobiliari.

Argomenti: nessuno

```yaml
- stage: propertyNormalize
```

### filter_country

Tiene le righe dei paesi indicati.

Argomenti: `code…`

```yaml
- stage: filter_country
  args:
    - IT
    - FR
```

### store

Conserva le righe correnti sotto un'etichetta.

Argomenti: `label`

```yaml
- stage: store
  args:
    - source_a
```

### reset

Riparte da un dataset vuoto.

Argomenti: nessuno

```yaml
- stage: reset
```

### union_with

Aggiunge le righe conservate sotto una o più etichette.

Argomenti: `label…`

```yaml
- stage: union_with
  args:
    - source_a
    - source_b
```

### unionByName

Aggiunge righe da file, allineando le colonne per nome.

Argomenti: `source…`

```yaml
- stage: unionByName
  args:
    - format: parquet
      path: s3a://my-bucket/previous/
```

### intersectByName

Tiene le righe presenti anche nei file.

Argomenti: `source…`

```yaml
- stage: intersectByName
  args:
    - format: parquet
      path: s3a://my-bucket/active/
```

### exceptByName

Toglie le righe presenti nei file.

Argomenti: `source…`

```yaml
- stage: exceptByName
  args:
    - format: parquet
      path: s3a://my-bucket/excluded/
```

### joinWithByName

Join con un file su colonne chiave: `inner` (default), `left`, `right` o `full`.

Argomenti: `source, keys, joinType?`

```yaml
- stage: joinWithByName
  args:
    - format: parquet
      path: s3a://my-bucket/catalogue/
    - - sku
    - left
```

### cache

Tiene in memoria le righe correnti.

Argomenti: nessuno

```yaml
- stage: cache
```

### echo

Aiuto al debug: scrive il messaggio nella colonna `_echo`.

Argomenti: `message?`

```yaml
- stage: echo
  args:
    - checkpoint
```

## Lettura di file e database

### load_csv

Legge un CSV. `${INPUT_CSV_PATH}` è il dataset di input del job.

Argomenti: `path or options`

```yaml
- stage: load_csv
  args:
    - path: ${INPUT_CSV_PATH}
      header: "true"
```

### load_parquet

Legge Parquet.

Argomenti: `options`

```yaml
- stage: load_parquet
  args:
    - path: s3a://my-bucket/events/
```

### load_json

Legge JSON, un oggetto per riga o su più righe.

Argomenti: `options`

```yaml
- stage: load_json
  args:
    - path: s3a://my-bucket/events.jsonl
      multiline: false
```

### load_avro

Legge Avro.

Argomenti: `path or options`

```yaml
- stage: load_avro
  args:
    - s3a://my-bucket/data.avro
```

### load_xml

Legge XML, una riga per `rowTag`.

Argomenti: `options`

```yaml
- stage: load_xml
  args:
    - path: s3a://my-bucket/feed.xml
      rowTag: item
```

### load_union

Legge più file e li mette uno sotto l'altro per nome di colonna.

Argomenti: `source…`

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

Legge una tabella Delta Lake.

Argomenti: `path or options`

```yaml
- stage: load_delta
  args:
    - s3a://my-bucket/delta/
```

### load_iceberg

Legge una tabella Apache Iceberg.

Argomenti: `table or options`

```yaml
- stage: load_iceberg
  args:
    - catalog.db.table
```

### load_postgres

Legge una tabella PostgreSQL (porta 5432 di default).

Argomenti: `options`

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

Legge una tabella MySQL (porta 3306 di default).

Argomenti: `options`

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

Legge qualunque database con un driver JDBC.

Argomenti: `options`

```yaml
- stage: load_db
  args:
    - url: jdbc:postgresql://db.example.com:5432/shop
      dbtable: public.orders
      user: reader
      password: <password>
```

### load_mongodb

Legge una collection MongoDB.

Argomenti: `options`

```yaml
- stage: load_mongodb
  args:
    - uri: mongodb://db.example.com:27017
      database: shop
      collection: products
```

### load_cassandra

Legge una tabella Cassandra.

Argomenti: `options`

```yaml
- stage: load_cassandra
  args:
    - keyspace: shop
      table: events
```

### load_elasticsearch

Legge un indice Elasticsearch.

Argomenti: `options`

```yaml
- stage: load_elasticsearch
  args:
    - path: articles
      es.nodes: search.example.com
```

### load_bigquery

Legge una tabella BigQuery.

Argomenti: `table or options`

```yaml
- stage: load_bigquery
  args:
    - project.dataset.table
```

### load_athena

Legge una tabella Amazon Athena via JDBC.

Argomenti: `options`

```yaml
- stage: load_athena
  args:
    - url: jdbc:awsathena://athena.eu-west-1.amazonaws.com:443
      dbtable: shop.orders
```

### load_kafka

Legge un topic Kafka.

Argomenti: `options`

```yaml
- stage: load_kafka
  args:
    - kafka.bootstrap.servers: broker.example.com:9092
      subscribe: events
```

## Scrittura verso altri sistemi

Il dataset di output di un'esecuzione lo scrive il blocco `output`, non questi stage. Servono a mandare una copia altrove; le righe proseguono verso lo stage successivo.

### save_csv

Scrive CSV.

Argomenti: `path, mode?`

```yaml
- stage: save_csv
  args:
    - s3a://my-bucket/out/
    - overwrite
```

### save_parquet

Scrive Parquet. Le stesse opzioni valgono per `save_json`, `save_avro` e `save_delta`.

Argomenti: `options`

```yaml
- stage: save_parquet
  args:
    - path: s3a://my-bucket/orders/
      mode: append
      partitionBy: day
```

### save_json

Scrive JSON, una riga per record.

Argomenti: `options`

```yaml
- stage: save_json
  args:
    - path: s3a://my-bucket/events/
      mode: append
```

### save_avro

Scrive Avro.

Argomenti: `options`

```yaml
- stage: save_avro
  args:
    - path: s3a://my-bucket/avro/
      mode: overwrite
```

### save_xml

Scrive XML.

Argomenti: `options`

```yaml
- stage: save_xml
  args:
    - path: s3a://my-bucket/feed/
      rowTag: item
```

### save_delta

Scrive una tabella Delta Lake.

Argomenti: `options`

```yaml
- stage: save_delta
  args:
    - path: s3a://my-bucket/articles
      mode: append
```

### save_iceberg

Scrive una tabella Apache Iceberg.

Argomenti: `options`

```yaml
- stage: save_iceberg
  args:
    - path: catalog.db.events
      mode: append
```

### save_postgres

Scrive in una tabella PostgreSQL.

Argomenti: `options`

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

Scrive in una tabella MySQL.

Argomenti: `options`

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

Inserisce o aggiorna le righe per chiave. La tabella deve avere un vincolo UNIQUE su `key_columns`.

Argomenti: `options`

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

Scrive in qualunque database con un driver JDBC.

Argomenti: `options`

```yaml
- stage: save_db
  args:
    - url: jdbc:postgresql://db.example.com:5432/shop
      dbtable: public.events
      user: writer
      password: <password>
```

### save_mongodb

Scrive in una collection MongoDB.

Argomenti: `options`

```yaml
- stage: save_mongodb
  args:
    - connection.uri: mongodb://db.example.com:27017
      database: shop
      collection: leads
      mode: append
```

### save_cassandra

Scrive in una tabella Cassandra.

Argomenti: `options`

```yaml
- stage: save_cassandra
  args:
    - keyspace: shop
      table: events
      mode: append
```

### save_elasticsearch

Scrive in un indice Elasticsearch.

Argomenti: `options`

```yaml
- stage: save_elasticsearch
  args:
    - path: articles
      es.nodes: search.example.com
      mode: append
```

### save_bigquery

Scrive in una tabella BigQuery.

Argomenti: `options`

```yaml
- stage: save_bigquery
  args:
    - table: project.dataset.events
      mode: append
      writeMethod: direct
```

### save_kafka

Pubblica le righe su un topic Kafka; serve una colonna `value`.

Argomenti: `options`

```yaml
- stage: save_kafka
  args:
    - kafka.bootstrap.servers: broker.example.com:9092
      topic: events
```

### downloadMedia

Salva il file a cui punta una colonna URL. Aggiunge `media_path` e `media_status`. Con `license` e `allow` salva solo i file con una licenza ammessa.

Argomenti: `config`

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

## API di ricerca e social

### socialAPI

JSON da un'API social o finanziaria ufficiale, con il tuo token.

Argomenti: `config`

### youtubeComments

Commenti dei video YouTube, con la Data API ufficiale e la tua chiave.

Argomenti: `config`

```yaml
- stage: youtubeComments
  args:
    - channels:
        - "@ChannelHandle"
      days: 30
```

### facebookComments

Post e commenti delle Pagine collegate dal proprietario, con la Graph API ufficiale.

Argomenti: `config`

```yaml
- stage: facebookComments
  args:
    - pages:
        - <pageId>
      days: 30
```

### instagramComments

Contenuti e commenti degli account professionali collegati dal proprietario, con la Graph API ufficiale.

Argomenti: `config`

```yaml
- stage: instagramComments
  args:
    - accounts:
        - <accountId>
      days: 30
```

### webSearch

Ricerca web con l'API ufficiale Custom Search di Google, con la tua chiave e il tuo motore. Una riga per risultato: `result_title`, `result_link`, `result_snippet`.

Argomenti: `config`

```yaml
- stage: webSearch
  args:
    - query: renewable energy tenders
      num_results: 20
      lang: lang_en
```

### searchEngine

Cerca un prodotto per EAN con l'API ufficiale del motore di ricerca, con la tua chiave.

Argomenti: `config`

```yaml
- stage: searchEngine
  args:
    - provider: google
      ean: $ean
      num_results: 10
```

## Plugin di arricchimento

Questi stage fanno parte del plugin di arricchimento e funzionano quando è abilitato per la tua organizzazione. L'elenco degli stage nella console mostra quelli che hai, compresi altri non riportati qui.

### httpSource

Legge un'API JSON (GET o POST, a pagine con `{page}`) o un CSV di dati aperti, anche compresso, descritti nello YAML. Ogni campo è un'espressione regolare con un gruppo di cattura; `record` divide la risposta in righe.

Argomenti: `config`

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

Coordinate di un indirizzo (OpenStreetMap Nominatim).

Argomenti: `column?, prefix?`

```yaml
- stage: geocode
  args:
    - address
    - geo_
```

### overpass

Conta gli elementi OpenStreetMap intorno a un punto.

Argomenti: `config`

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

Meteo attuale in un punto.

Argomenti: `latColumn?, lonColumn?`

```yaml
- stage: openMeteo
  args:
    - geo_lat
    - geo_lon
```

### satelliteIndices

Indici satellitari per un quadrato intorno a un punto, una riga per passaggio.

Argomenti: `lat?, lon?, buffer?, from?, to?, maxCloud?, maxPasses?`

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

Pericolosità di alluvioni e frane in Italia (ISPRA).

Argomenti: `lat?, lon?, radius?`

```yaml
- stage: floodLandslideHazard
  args:
    - lat
    - lon
    - 100
```

### countryInfo

Area, fascia di reddito e capitale di un paese.

Argomenti: `column?`

```yaml
- stage: countryInfo
  args:
    - country
```

### worldBank

Aggiunge a ogni riga gli indicatori della Banca Mondiale per codice paese.

Argomenti: `config`

```yaml
- stage: worldBank
  args:
    - on: country
      indicators: SP.POP.TOTL,NY.GDP.PCAP.CD
```

### eurostat

Aggiunge a ogni riga un valore Eurostat per codice NUTS.

Argomenti: `column?, dataset, outColumn?, filter?`

```yaml
- stage: eurostat
  args:
    - geo
    - nama_10r_2gdp
    - gdp
    - "&unit=MIO_EUR"
```

### istat

Aggiunge a ogni riga un valore ISTAT per codice territoriale.

Argomenti: `column?, flow, keyTemplate?, outColumn?`

```yaml
- stage: istat
  args:
    - territory
    - 22_289
    - A.{code}.JAN.99.9
    - population
```

### oecd

Aggiunge a ogni riga un valore OCSE per codice paese.

Argomenti: `column?, flow, keyTemplate?, outColumn?`

```yaml
- stage: oecd
  args:
    - country
    - OECD.SDD.STES,DSD_STES@DF_FINMARK,4.0
    - "{code}.M.IRSTCI....."
    - short_rate
```

### bancaItalia

Aggiunge a ogni riga il valore di una serie della Banca d'Italia.

Argomenti: `column?, flow, keyTemplate?, outColumn?`

```yaml
- stage: bancaItalia
  args:
    - key
    - BIP_PUB__BPM6
    - M.{code}....
    - bop
```

### fred

Serie FRED alla data della riga. Richiede la tua chiave FRED.

Argomenti: `series, dateColumn?, outColumn?`

```yaml
- stage: fred
  args:
    - GDPC1
    - date
    - gdp
```

### frankfurter

Cambio del giorno (tassi di riferimento della Banca Centrale Europea).

Argomenti: `dateColumn?, base?, target?`

```yaml
- stage: frankfurter
  args:
    - date
    - EUR
    - USD
```

### gleif

Identificativo LEI di un'azienda.

Argomenti: `config`

```yaml
- stage: gleif
  args:
    - on: company
```

### landRegistry

Prezzi di vendita in Inghilterra e Galles per codice postale (HM Land Registry).

Argomenti: `postcodeColumn?, limit?`

```yaml
- stage: landRegistry
  args:
    - postcode
    - 100
```

### gdelt

Tono o volume delle notizie mondiali su una query, nel tempo.

Argomenti: `query, days?, mode?, outColumn?`

```yaml
- stage: gdelt
  args:
    - renewable energy
    - 180
    - timelinetone
    - tone
```

## Analisi del testo e raggruppamento

### sentiment

Sentiment ed entità di una colonna di testo, con un modello linguistico. In una pipeline a più sorgenti va messo dentro ogni sorgente.

Argomenti: `textColumn?`

```yaml
- stage: sentiment
  args:
    - message
```

### aggregatesentiment

Somma il sentiment e conta le righe per gruppo.

Argomenti: `groupColumn?`

```yaml
- stage: aggregatesentiment
  args:
    - country
```

### avg_sentiment_by_key

Sentiment medio per gruppo.

Argomenti: `groupColumn?`

```yaml
- stage: avg_sentiment_by_key
  args:
    - country
```

### sentiment_monthly

Sentiment aggregato per mese.

Argomenti: `textColumn?`

```yaml
- stage: sentiment_monthly
  args:
    - message
```

### propertyClusterML

Raggruppa le righe con K-means o una mistura gaussiana.

Argomenti: `config?`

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

Dopo un blocco `match`, verifica con le immagini che i prodotti abbinati siano gli stessi.

Argomenti: nessuno

```yaml
- stage: imageMatchVerify
```

## Indici di conoscenza

### rag_ingest

Aggiunge le righe a un indice su LlamaCloud o Weaviate, con la tua credenziale.

Argomenti: `config`

```yaml
- stage: rag_ingest
  args:
    - provider: weaviate
      index_name: articles
      text_column: body
      id_column: url
```

### rag_query

Per ogni riga cerca nell'indice e aggiunge i passaggi migliori in JSON.

Argomenti: `config`

```yaml
- stage: rag_query
  args:
    - provider: weaviate
      index_name: articles
      question_column: summary
      top_k: 5
```

### rag_dedup

Scarta o segna le righe già presenti nell'indice.

Argomenti: `config`

```yaml
- stage: rag_dedup
  args:
    - provider: weaviate
      index_name: articles
      text_column: body
      similarity_threshold: 0.95
```

### rag_index_stats

Una riga con lo stato dell'indice.

Argomenti: `config`

```yaml
- stage: rag_index_stats
  args:
    - provider: weaviate
      index_name: articles
```
