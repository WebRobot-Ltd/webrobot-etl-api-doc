---
title: Avvio rapido
description: "Crea una chiave API, definisci una pipeline, eseguila e interroga il risultato, in cinque chiamate."
---

# Avvio rapido

Definirai una piccola pipeline che legge una libreria di prova, la eseguirai e interrogherai le righe con SQL. Gli stessi passi si possono fare nella console o con il [plugin per Claude](../integrations/claude-plugin).

## Prima di iniziare

Servono un account (la registrazione è su invito: chiedilo su [www.webrobot.eu](https://www.webrobot.eu/it)) con ruolo **admin** o **developer** e un piano attivo. Nei piani SaaS eseguire un job consuma crediti.

## 1. La chiave API

Nella console apri **Build › Developer › API** e scegli **Request New API Key**. Il segreto si vede una volta sola. Per creare chiavi serve un admin.

```bash
export WEBROBOT_KEY="key_id:secret"
curl -s https://api.webrobot.eu/api/webrobot/api/auth/me -H "X-API-Key: $WEBROBOT_KEY"
```

La risposta riporta utente, organizzazione e ruolo. Un 401 significa che il valore non è nella forma `key_id:secret`.

## 2. Descrivi il lavoro

Salva questo testo in `books.yaml`. Contiene tre documenti: un progetto, una pipeline e il job che la esegue.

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

La pipeline legge la prima pagina e altre due, poi crea una riga per libro. [YAML delle pipeline](../etl/pipelines) spiega ogni parte.

## 3. Verifica e applica

L'API riceve il testo YAML dentro un corpo JSON.

```bash
API=https://api.webrobot.eu/api/webrobot/api
jq -Rs '{yaml: .}' books.yaml > books.json

curl -s $API/manifest/validate -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" -d @books.json
curl -s $API/manifest/apply    -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" -d @books.json
```

`validate` non salva nulla. Segnala come "not found" i riferimenti del job, perché il progetto non esiste ancora: è normale. `apply` restituisce l'id di ogni documento e un elenco `errors`, che deve essere vuoto. Applicando di nuovo si aggiornano gli stessi oggetti, riconosciuti dal nome.

## 4. Esegui il job

Usa l'id del progetto e l'id del job della risposta precedente.

```bash
curl -s -X POST $API/projects/id/$PROJECT/jobs/$JOB/execute -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" -d '{}'
curl -s "$API/projects/id/$PROJECT/jobs/$JOB/executions/$EXECUTION/wait?timeoutSec=45" -H "X-API-Key: $WEBROBOT_KEY"
```

`execute` restituisce l'id dell'esecuzione. `wait` risponde quando l'esecuzione finisce, o dopo 45 secondi: richiamalo finché `terminal` è `true`. L'ultima risposta contiene il `taskId`. I primi minuti possono servire a preparare le macchine.

## 5. Interroga il risultato

```bash
curl -s $API/datasets/query/task/$TASK -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" \
  -d '{"sql": "SELECT title, price FROM {table} LIMIT 10"}'
```

`{table}` indica l'output di quell'esecuzione.

## Prossimi passi

- [Leggere altri tipi di pagina](../etl/crawling) ed [estrarre i campi](../etl/extraction).
- [Mettere il progetto a orario](../etl/jobs#orari).
- [Dare il dataset a un agente](../agents/profiles).
