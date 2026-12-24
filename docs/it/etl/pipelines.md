---
title: YAML delle pipeline
description: "La struttura di una pipeline WebRobot: stage, argomenti posizionali, variabili, output e metadata."
---

# YAML delle pipeline

Una pipeline è una lista di stage. Il primo produce righe, i successivi aggiungono colonne o trasformano le righe, e il blocco `output` scrive il risultato come dataset.

```yaml
pipeline:
  - stage: load_csv
    args:
      - { path: "${INPUT_CSV_PATH}", header: "true" }
  - stage: wget
    args: ["$url"]
  - stage: extract
    args:
      - { selector: "h1", method: text, as: title }
      - { selector: ".price_color", method: price, as: price }
output: { format: parquet, mode: overwrite, path: "${OUTPUT_PARQUET_PATH}" }
```

Questa pipeline prende un CSV con una colonna `url`, legge ogni pagina e aggiunge `title` e `price` a ogni riga.

In un [manifest](../guide/concepts#il-manifest) lo stesso contenuto va sotto `spec`. Nel Pipeline Designer della console è l'anteprima YAML.

## Stage e argomenti

`args` è sempre una **lista**, e il motore la legge **per posizione**, nell'ordine dell'[elenco degli stage](./stages). Una mappa è un solo argomento, non un insieme di argomenti con nome:

```yaml
- stage: wgetExplore
  args: ["li.next a", 4, 1]    # selector, depth, maxLinks
```

Per impostare il terzo argomento vanno indicati anche i primi due. Maiuscole e trattini bassi nei nomi degli stage non contano.

Il primo stage deve produrre righe: `wget`, `visit`, `urlList`, uno stage `load_…` o un connettore. Una trasformazione in prima posizione non ha nulla su cui lavorare.

## Variabili

| Forma | Significato |
|---|---|
| `$colonna` | Il valore di una colonna della riga corrente. |
| `${INPUT_CSV_PATH}` | Il dataset di input del job. |
| `${OUTPUT_PARQUET_PATH}` | Dove questa esecuzione scrive il risultato. |

Se un job ha un dataset di input e la pipeline non comincia con `load_csv`, il dataset viene caricato da solo come primo passo.

`$colonna` funziona in qualunque argomento, quindi una pipeline può servire molti input: metti gli URL o i termini di ricerca in un dataset e richiamali per colonna.

## Chiavi di primo livello

| Chiave | Uso |
|---|---|
| `pipeline` | La lista degli stage. |
| `sources`, `combine`, `match` | Più sorgenti in una pipeline: vedi [Più sorgenti](./multi-source). |
| `python_extensions` | Le tue funzioni Python: vedi [Estensioni Python](./python-extensions). |
| `output` | `path`, `format` (default `parquet`), `mode` (default `overwrite`). |
| `metadata` | Impostazioni per le esecuzioni ripetute, qui sotto. |

## Esecuzioni ripetute

`metadata` permette a una pipeline a orario di tenere solo le novità.

```yaml
metadata:
  since: 7d
  date_col: posted
  dedup_key: url
pipeline:
  - stage: wget
    args: ["https://news.example/latest"]
  - stage: flatSelect
    args:
      - "article"
      - - { selector: "a", method: href, as: url }
        - { selector: "h2", method: text, as: title }
        - { selector: "time", method: "attr:datetime", as: posted }
output: { format: parquet, mode: overwrite, path: "${OUTPUT_PARQUET_PATH}" }
```

| Chiave | Effetto |
|---|---|
| `since` | Tiene le righe da questa data in poi: `today`, una data ISO o un periodo come `7d` o `2w`. `yesterday` tiene solo quel giorno. |
| `date_col` | La colonna guardata da `since` (default `posted`). Deve contenere date ISO. |
| `dedup_key` | Scarta le righe la cui chiave è già comparsa in un'esecuzione precedente. |
| `dedup_version` | Con `dedup_key`: lascia passare di nuovo una riga quando questa colonna è più recente. |

## Farsi aiutare

- Il **Pipeline Designer** (Build › Studio) costruisce una pipeline da una descrizione, oppure la componi tu dal catalogo degli stage scegliendo i selettori sulla pagina vera.
- Il [plugin per Claude](../integrations/claude-plugin) fa lo stesso da Claude Code.
- `POST /webrobot/api/manifest/validate` rifiuta stage sconosciuti ed estensioni malformate. Non controlla la forma degli argomenti: prova prima la pipeline su un input piccolo.
