---
title: Several sources
description: "Read several sources in one pipeline, put them together with union, intersect, except or join, and match equal items."
---

# Several sources

To compare or merge sources, use one pipeline with a `sources` block. Each source has its own stages. The platform tags the rows with a `source` column, puts them together, and runs the top-level `pipeline` on the result.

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

The result has one row per product found in at least two sources: the key, the number of `sources`, and `offers`, a JSON list with the source, name and price of each offer.

## How rows are put together

`combine` decides what happens where the sources meet. Without it, the rows are stacked (`union`).

| `type` | Needs | Result |
|---|---|---|
| `union` | | All the rows, columns aligned by name. |
| `intersect` | `key`, optional `min_sources` | Rows whose key is in every source, or in at least `min_sources`. |
| `except` | `key` | Rows of the first source whose key is in no other. |
| `join` | `key`, `fields`, optional `how` | One row per key, with columns named `<source>_<field>`. `how` is `inner` or `left`. |

```yaml
combine:
  type: join
  key: product_key
  fields: [name, price]
  how: left
```

## Matching items

`match` groups the rows by `key`, after the common `pipeline`.

| Key | Meaning |
|---|---|
| `key` | The column that identifies the same item in every source. |
| `collect` | The columns to put in `offers`. The source name is added by itself. |
| `title` | A column whose first value becomes the `title` of the group. |
| `min_sources` | Drop groups found in fewer sources. |
| `verify_image` | `true` to compare the product images as a further check. Needs `image_url` in `collect`. |

The key decides the quality of the result. Use a code when there is one (EAN, SKU, tax number). If you only have a name, normalise it in SQL first: lower case, no punctuation, no generic words. Titles almost never match as they are.

## Rules to remember

- Keep `source` in every `SELECT` of the common pipeline: `match` counts the sources with it.
- Do not create a `source` column yourself.
- Give the same column names to the same fields in every source.
- Run language-model stages such as `sentiment` inside each source, before the rows are put together.
- To compare your own catalogue, export it from your system and load it as a dataset. There is no need to collect your own shop.
