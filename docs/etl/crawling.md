---
title: Reading web pages
description: "Choose the right stage to fetch pages, follow pagination and open detail pages, and what you may collect."
---

# Reading web pages

## What you may collect

A pipeline runs again and again, so it has to stay lawful and within the terms of each source.

- Read only pages that are public. Do not automate logins and do not go around paywalls.
- Respect `robots.txt` and the site's terms of use, and keep the pace modest.
- For social networks use the official APIs. The [stage reference](./stages#search-and-social-apis) lists the available connectors.
- If a site refuses automated access, look for its API, a licence or another source.
- Personal data needs a legal basis: that responsibility is yours.

The console's source catalogue notes what is known about the terms of the sources it lists.

## HTTP or browser

| Stage | Use it when |
|---|---|
| [`wget`](./stages#wget) | The content is in the HTML the server sends. It is the fastest and cheapest choice. |
| [`visit`](./stages#visit) | The page builds its content with JavaScript. |
| [`resilientFetch`](./stages#resilientfetch) | You do not know: it tries HTTP and opens a browser only if needed. |

The same choice exists for the stages that follow links: `wgetExplore`, `visitExplore`, `resilientExplore`, and `wgetJoin`, `visitJoin`, `resilientJoin`.

## Pagination

Look at how the "next" control works.

**It is a link.** Follow it with an explore stage. The arguments are the selector, how many more pages to read, and how many links to follow on each page.

```yaml
pipeline:
  - stage: wget
    args: ["https://books.toscrape.com/"]
  - stage: wgetExplore
    args: ["li.next a", 4, 1]
  - stage: flatSelect
    args:
      - "article.product_pod"
      - - { selector: "h3 a", method: "attr:title", as: title }
        - { selector: ".price_color", method: text, as: price }
output: { format: parquet, mode: overwrite, path: "${OUTPUT_PARQUET_PATH}" }
```

**It is a button.** Use [`visitPaginate`](./stages#visitpaginate), or [`fetch`](#acting-on-the-page) with actions.

**You know the addresses.** List them with [`urlList`](./stages#urllist), or load them from a dataset.

## Detail pages

To open the page of each item, follow its link with a join stage. Each row keeps its columns and gets the new page.

```yaml
pipeline:
  - stage: wget
    args: ["https://books.toscrape.com/"]
  - stage: flatSelect
    args:
      - "article.product_pod"
      - - { selector: "h3 a", method: "attr:title", as: title }
        - { selector: "h3 a", method: href, as: url }
  - stage: wgetJoin
    args: ["$url"]
  - stage: extract
    args:
      - { selector: "#product_description + p", method: text, as: description }
output: { format: parquet, mode: overwrite, path: "${OUTPUT_PARQUET_PATH}" }
```

## Acting on the page

Some pages show their data only after a click or a search. The [`fetch`](./stages#fetch) stage opens the page in a browser and runs a list of actions before the extraction.

```yaml
- stage: fetch
  args:
    - "https://shop.example/search"
    - actions:
        - { action: input, params: { selector: "input[name=q]", text: "desk lamp" } }
        - { action: click, params: { selector: "button[type=submit]" } }
        - { action: wait_for_selector, params: { selector: ".result", timeout: 10000 } }
```

Actions include `click`, `input`, `select`, `key_press`, `hover`, `scroll`, `scroll_to_bottom`, `wait`, `wait_for_selector`, `closeCookiePopups`, `screenshot`, `paginate` and `loadmore`. The easiest way to write them is **Record actions** in the Pipeline Designer.

## Documents

`wget` also reads PDF, DOCX and XLSX files. Extract the text as from a page:

```yaml
- stage: wget
  args: ["https://example.com/report.pdf"]
- stage: extract
  args:
    - { selector: body, method: text, as: document_text }
```

## Many pages

`urlList` spreads its rows over the workers. After another stage that produces many rows, add [`repartition`](./stages#repartition) so that the next fetches run in parallel.
