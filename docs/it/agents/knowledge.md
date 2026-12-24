---
title: Conoscenza
description: "Indicizzare documenti e righe perché agenti e pipeline possano cercarli per significato."
---

# Conoscenza

Un indice di conoscenza permette a un agente di trovare i passaggi che contano nei tuoi documenti, invece di riceverli tutti. La console e l'API usano un indice su **LlamaCloud**; le pipeline possono usare anche **Weaviate**. Entrambi funzionano con la credenziale della tua organizzazione per quel fornitore.

Nella console: **Build › AI Assistant › Knowledge**.

## Riempire un indice

Carica un documento:

```bash
curl -s https://api.webrobot.eu/api/webrobot/api/rag/ingest \
  -H "X-API-Key: $WEBROBOT_KEY" \
  -F "file=@handbook.pdf" -F "index_name=handbook"
```

Senza `index_name` si usa l'indice predefinito della tua organizzazione.

Oppure riempilo da una pipeline, con un passaggio per riga:

```yaml
- stage: rag_ingest
  args:
    - { provider: weaviate, index_name: articles, text_column: body, id_column: url }
```

`id_column` evita di salvare due volte una pagina riletta.

## Cercare

`POST /webrobot/api/rag/query` riceve una domanda e restituisce i passaggi più vicini con la loro fonte.

```json
{ "question": "How many days of notice for a return?", "indexName": "handbook", "topK": 5 }
```

In una pipeline `rag_query` aggiunge i passaggi a ogni riga e `rag_dedup` scarta le righe già nell'indice: vedi l'[elenco degli stage](../etl/stages#indici-di-conoscenza).

## Indice o SQL

Usa un indice per testi da cercare per significato: manuali, articoli, ticket. Usa [SQL su un dataset](../etl/datasets) per cifre, date e conteggi, dove la risposta deve essere esatta.
