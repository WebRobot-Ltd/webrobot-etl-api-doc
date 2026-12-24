---
title: Extracting fields
description: "Turn pages into columns with CSS selectors, repeated blocks, main-text extraction or a language model."
---

# Extracting fields

## One row per page

`extract` adds columns to the row of the page. Each extractor is a map with three keys: the CSS `selector`, the `method`, and the column name in `as`.

```yaml
- stage: extract
  args:
    - { selector: "h1", method: text, as: title }
    - { selector: ".price_color", method: price, as: price }
    - { selector: "img", method: "attr:src", as: image }
```

## One row per item

`flatSelect` takes the selector of the repeated block, then the extractors. The field selectors are searched inside each block.

```yaml
- stage: flatSelect
  args:
    - "article.product_pod"
    - - { selector: "h3 a", method: "attr:title", as: title }
      - { selector: ".price_color", method: text, as: price }
      - { selector: "h3 a", method: href, as: url }
```

## Methods

| Method | Result |
|---|---|
| `text` | The text of the element. |
| `code` | Its HTML. |
| `attr:<name>` | An attribute, for example `attr:title`. |
| `href`, `src` | The link or the source address. |
| `price` | The price found in the text. |
| `boilerPipe` | The main text of an article, without menus and sidebars. Use it on `body`. |

## Selectors that last

- Prefer stable attributes and meaningful classes: `[data-sku]`, `[itemprop=price]`, `article`, `.product-card`.
- Avoid positions (`:nth-of-type`) and generated class names.
- Judge the result, not only the row count: a selector that broke often gives the right number of rows with empty columns.

**Pick visually** in the Pipeline Designer writes the selectors from the elements you click.

## With a language model

When the structure changes from page to page, describe the fields instead of selecting them.

```yaml
- stage: iextract
  args:
    - { selector: body, method: code }
    - "Extract the product title (field: title), the brand (field: brand) and the price as a number (field: price). Empty string when missing."
    - "p_"
```

This gives `p_title`, `p_brand` and `p_price`. Always name the fields with `(field: name)` and set the prefix, so that the next stages know the column names.

`intelligentFlatSelect` does the same for repeated blocks. Both use tokens on every page: for a stable site, selectors cost less and give the same answer every time.

## Clean the values

End the pipeline with `sql_query`. The current rows are the table `df`:

```yaml
- stage: sql_query
  args:
    - >-
      SELECT DISTINCT title, url,
      CAST(regexp_replace(price, '[^0-9.]', '') AS DOUBLE) AS price
      FROM df WHERE title IS NOT NULL
```

Put it after the last stage that fetches pages: SQL keeps the selected columns and drops the pages. For logic that SQL cannot express, write a [Python extension](./python-extensions).
