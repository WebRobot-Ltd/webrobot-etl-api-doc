---
title: Più sorgenti
description: "Leggere più sorgenti in una pipeline, unirle con union, intersect, except o join, e abbinare gli elementi uguali."
---

# Più sorgenti

Per confrontare o unire sorgenti usa una sola pipeline con il blocco `sources`. Ogni sorgente ha i suoi stage. La piattaforma aggiunge alle righe la colonna `source`, le mette insieme ed esegue sul risultato la `pipeline` di primo livello.

```yaml
sources:
  catalogue:
    pipeline:
      - stage: load_csv
        args: [{ path: "${INPUT_CSV_PATH}", header: "true" }]
  shop_a:
    pipeline:
      - stage: wget
        args: ["https://shop-a.example/lamps"]
      - stage: flatSelect
        args:
          - ".product"
          - - { selector: ".name", method: text, as: name }
            - { selector: ".price", method: text, as: price }
            - { selector: "[data-ean]", method: "attr:data-ean", as: ean }
pipeline:
  - stage: sql_query
    args: ["SELECT source, name, price, lpad(ean, 13, '0') AS product_key FROM df WHERE ean IS NOT NULL"]
match:
  key: product_key
  collect: [name, price]
  min_sources: 2
output: { format: parquet, mode: overwrite, path: "${OUTPUT_PARQUET_PATH}" }
```

Il risultato ha una riga per ogni prodotto trovato in almeno due sorgenti: la chiave, il numero di sorgenti in `sources` e `offers`, una lista JSON con sorgente, nome e prezzo di ogni offerta.

## Come si uniscono le righe

`combine` decide cosa succede dove le sorgenti si incontrano. Senza, le righe si mettono una sotto l'altra (`union`).

| `type` | Richiede | Risultato |
|---|---|---|
| `union` | | Tutte le righe, con le colonne allineate per nome. |
| `intersect` | `key`, facoltativo `min_sources` | Le righe la cui chiave è in tutte le sorgenti, o in almeno `min_sources`. |
| `except` | `key` | Le righe della prima sorgente la cui chiave non è in nessun'altra. |
| `join` | `key`, `fields`, facoltativo `how` | Una riga per chiave, con colonne chiamate `<sorgente>_<campo>`. `how` è `inner` o `left`. |

```yaml
combine:
  type: join
  key: product_key
  fields: [name, price]
  how: left
```

## Abbinare gli elementi

`match` raggruppa le righe per `key`, dopo la `pipeline` comune.

| Chiave | Significato |
|---|---|
| `key` | La colonna che identifica lo stesso elemento in ogni sorgente. |
| `collect` | Le colonne da mettere in `offers`. Il nome della sorgente si aggiunge da solo. |
| `title` | Una colonna il cui primo valore diventa il `title` del gruppo. |
| `min_sources` | Scarta i gruppi trovati in meno sorgenti. |
| `verify_image` | `true` per confrontare anche le immagini dei prodotti. Richiede `image_url` in `collect`. |

La qualità del risultato dipende dalla chiave. Usa un codice quando c'è (EAN, SKU, partita IVA). Se hai solo un nome, normalizzalo prima in SQL: minuscole, niente punteggiatura, niente parole generiche. I titoli così come sono non coincidono quasi mai.

## Regole da ricordare

- Tieni `source` in ogni `SELECT` della pipeline comune: `match` la usa per contare le sorgenti.
- Non creare tu una colonna `source`.
- Dai lo stesso nome agli stessi campi in ogni sorgente.
- Esegui gli stage con un modello linguistico, come `sentiment`, dentro ogni sorgente, prima dell'unione.
- Per confrontare il tuo catalogo, esportalo dal tuo sistema e caricalo come dataset. Non serve raccogliere il tuo stesso negozio.
