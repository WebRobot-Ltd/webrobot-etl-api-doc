---
title: Python extensions
description: "Write row logic in Python inside a pipeline: contract, types, validation and examples."
---

# Python extensions

A Python extension is a function written inside the pipeline and used as a stage. Use it for logic that belongs to one pipeline and that SQL cannot express well.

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

## The contract

- The function receives a row as a `dict` and returns a `dict` with **all the original fields plus the new ones**.
- The key under `python_extensions.stages`, the name after `def` and the name in the stage are the same. `stages` is a map, not a list.
- Only the standard library. No files, network, database or language model: the function sees the row and nothing else.
- Do not raise errors: return a default value, so that one bad row does not stop the run.

## Types

| `type` | Stage name | Use |
|---|---|---|
| `row_transform` | `python_row_transform:<name>` | Parse, normalise or score one row. The usual choice. |
| `dataframe_transform` | `python_dataframe_transform:<name>` | Work on the whole table with the Spark DataFrame API. |
| `source` | `python_source:<name>` | Produce the rows a pipeline starts from. |

The prefix of the stage must match the type.

## Check before you run

- `POST /webrobot/api/python-extensions/validate` checks a function without running it.
- `POST /webrobot/api/manifest/validate` finds unknown stages and a prefix that does not match the type.
- The [Claude plugin](../integrations/claude-plugin) writes the function from a description and reviews its security.

## More examples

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

Python extensions are listed in the Pro plan. For code to share between pipelines or organizations, see [Plugins](./plugins).
