---
title: Pipeline YAML
description: "The structure of a WebRobot pipeline: stages, positional arguments, variables, output and metadata."
---

# Pipeline YAML

A pipeline is a list of stages. The first one produces rows, the next ones add columns or change the rows, and the `output` block writes the result as a dataset.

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

This pipeline takes a CSV with a `url` column, reads each page and adds `title` and `price` to every row.

In a [manifest](../guide/concepts#the-manifest) the same content goes under `spec`. In the console's Pipeline Designer it is the YAML preview.

## Stages and arguments

`args` is always a **list**, and the engine reads it **by position**, in the order given in the [stage reference](./stages). A map is one argument, not a set of named ones:

```yaml
- stage: wgetExplore
  args: ["li.next a", 4, 1]    # selector, depth, maxLinks
```

To set the third argument you must also give the first two. Stage names ignore case and underscores.

Start with a stage that produces rows: `wget`, `visit`, `urlList`, a `load_…` stage or a connector. A transformation in first position has nothing to work on.

## Variables

| Form | Meaning |
|---|---|
| `$column` | The value of a column of the current row. |
| `${INPUT_CSV_PATH}` | The job's input dataset. |
| `${OUTPUT_PARQUET_PATH}` | Where this run writes its output. |

If a job has an input dataset and the pipeline does not begin with `load_csv`, the dataset is loaded for you as the first step.

Because `$column` works in any argument, one pipeline can serve many inputs: put the URLs or the search terms in a dataset and refer to them by column.

## Top-level keys

| Key | Use |
|---|---|
| `pipeline` | The list of stages. |
| `sources`, `combine`, `match` | Several sources in one pipeline: see [Several sources](./multi-source). |
| `python_extensions` | Your own Python functions: see [Python extensions](./python-extensions). |
| `output` | `path`, `format` (default `parquet`), `mode` (default `overwrite`). |
| `metadata` | Settings for repeated runs, below. |

## Repeated runs

`metadata` lets a scheduled pipeline keep only what is new.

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

| Key | Effect |
|---|---|
| `since` | Keep rows from this date on: `today`, an ISO date, or a span such as `7d` or `2w`. `yesterday` keeps that day only. |
| `date_col` | The column `since` looks at (default `posted`). It must hold ISO dates. |
| `dedup_key` | Drop rows whose key was seen in an earlier run. |
| `dedup_version` | With `dedup_key`: let a row through again when this column is newer. |

## Write one with help

- **Pipeline Designer** (Build › Studio) builds a pipeline from a description, or lets you compose it from the stage catalogue and pick selectors on the real page.
- The [Claude plugin](../integrations/claude-plugin) does the same from Claude Code.
- `POST /webrobot/api/manifest/validate` rejects unknown stages and malformed extensions. It does not check the shape of arguments: try the pipeline on a small input first.
