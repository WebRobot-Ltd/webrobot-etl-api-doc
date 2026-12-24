---
title: Estensioni Python
description: "Scrivere logica sulle righe in Python dentro una pipeline: contratto, tipi, verifica ed esempi."
---

# Estensioni Python

Un'estensione Python è una funzione scritta dentro la pipeline e usata come stage. Serve per la logica che riguarda una sola pipeline e che SQL esprime male.

```yaml
pipeline:
  - stage: load_csv
    args: [{ path: "${INPUT_CSV_PATH}", header: "true" }]
  - stage: python_row_transform:parse_price
    args: []
python_extensions:
  stages:
    parse_price:
      type: row_transform
      function: |
        def parse_price(row):
            import re
            text = str(row.get('raw_price', '')).replace(',', '.')
            found = re.search(r'(\d+(?:\.\d+)?)', text)
            return {**row, 'price': float(found.group(1)) if found else None}
output: { format: parquet, mode: overwrite, path: "${OUTPUT_PARQUET_PATH}" }
```

## Il contratto

- La funzione riceve una riga come `dict` e restituisce un `dict` con **tutti i campi originali più quelli nuovi**.
- La chiave sotto `python_extensions.stages`, il nome dopo `def` e il nome nello stage sono uguali. `stages` è una mappa, non una lista.
- Solo la libreria standard. Niente file, rete, database o modelli linguistici: la funzione vede la riga e nient'altro.
- Non sollevare errori: restituisci un valore predefinito, così una riga sbagliata non ferma l'esecuzione.

## Tipi

| `type` | Nome dello stage | Uso |
|---|---|---|
| `row_transform` | `python_row_transform:<nome>` | Interpretare, normalizzare o valutare una riga. È la scelta abituale. |
| `dataframe_transform` | `python_dataframe_transform:<nome>` | Lavorare sull'intera tabella con la DataFrame API di Spark. |
| `source` | `python_source:<nome>` | Produrre le righe da cui parte una pipeline. |

Il prefisso dello stage deve corrispondere al tipo.

## Verifica prima di eseguire

- `POST /webrobot/api/python-extensions/validate` controlla una funzione senza eseguirla.
- `POST /webrobot/api/manifest/validate` trova gli stage sconosciuti e i prefissi che non corrispondono al tipo.
- Il [plugin per Claude](../integrations/claude-plugin) scrive la funzione da una descrizione e ne esamina la sicurezza.

## Altri esempi

```python
def add_discount(row):
    full = row.get('full_price') or 0
    price = row.get('price') or 0
    pct = round((full - price) / full * 100, 2) if full > 0 else 0.0
    return {**row, 'discount_pct': pct}

def split_category(row):
    parts = [p.strip() for p in str(row.get('category', '')).split('>') if p.strip()]
    return {**row, 'main_category': parts[0] if parts else None,
            'sub_category': parts[1] if len(parts) > 1 else None}
```

Le estensioni Python sono indicate nel piano Pro. Per codice da condividere fra pipeline o organizzazioni vedi [Plugin](./plugins).
