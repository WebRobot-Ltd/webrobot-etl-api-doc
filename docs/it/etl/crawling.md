---
title: Leggere pagine web
description: "Scegliere lo stage giusto per leggere le pagine, seguire la paginazione e aprire i dettagli, e cosa si può raccogliere."
---

# Leggere pagine web

## Cosa si può raccogliere

Una pipeline gira molte volte, quindi deve restare lecita e dentro i termini di ogni sorgente.

- Leggi solo pagine pubbliche. Non automatizzare accessi con password e non aggirare i paywall.
- Rispetta `robots.txt` e le condizioni d'uso del sito, e tieni un ritmo moderato.
- Per i social network usa le API ufficiali. L'[elenco degli stage](./stages#api-di-ricerca-e-social) riporta i connettori disponibili.
- Se un sito rifiuta l'accesso automatico, cerca la sua API, una licenza o un'altra sorgente.
- I dati personali richiedono una base giuridica: questa responsabilità è tua.

Il catalogo delle sorgenti della console riporta ciò che si sa delle condizioni dei siti elencati.

## HTTP o browser

| Stage | Quando usarlo |
|---|---|
| [`wget`](./stages#wget) | Il contenuto è nell'HTML inviato dal server. È la scelta più veloce ed economica. |
| [`visit`](./stages#visit) | La pagina costruisce il contenuto con JavaScript. |
| [`resilientFetch`](./stages#resilientfetch) | Non lo sai: prova con HTTP e apre un browser solo se serve. |

La stessa scelta vale per gli stage che seguono i link: `wgetExplore`, `visitExplore`, `resilientExplore`, e `wgetJoin`, `visitJoin`, `resilientJoin`.

## Paginazione

Guarda come funziona il comando "avanti".

**È un link.** Seguilo con uno stage explore. Gli argomenti sono il selettore, quante altre pagine leggere e quanti link seguire in ogni pagina.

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

**È un pulsante.** Usa [`visitPaginate`](./stages#visitpaginate), oppure [`fetch`](#agire-sulla-pagina) con le azioni.

**Conosci gli indirizzi.** Elencali con [`urlList`](./stages#urllist), o caricali da un dataset.

## Pagine di dettaglio

Per aprire la pagina di ogni elemento, segui il suo link con uno stage join. Ogni riga tiene le sue colonne e riceve la nuova pagina.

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

## Agire sulla pagina

Alcune pagine mostrano i dati solo dopo un clic o una ricerca. Lo stage [`fetch`](./stages#fetch) apre la pagina in un browser ed esegue una lista di azioni prima dell'estrazione.

```yaml
- stage: fetch
  args:
    - "https://shop.example/search"
    - actions:
        - { action: input, params: { selector: "input[name=q]", text: "desk lamp" } }
        - { action: click, params: { selector: "button[type=submit]" } }
        - { action: wait_for_selector, params: { selector: ".result", timeout: 10000 } }
```

Le azioni comprendono `click`, `input`, `select`, `key_press`, `hover`, `scroll`, `scroll_to_bottom`, `wait`, `wait_for_selector`, `closeCookiePopups`, `screenshot`, `paginate` e `loadmore`. Il modo più semplice di scriverle è **Record actions** nel Pipeline Designer.

## Documenti

`wget` legge anche file PDF, DOCX e XLSX. Il testo si estrae come da una pagina:

```yaml
- stage: wget
  args: ["https://example.com/report.pdf"]
- stage: extract
  args:
    - { selector: body, method: text, as: document_text }
```

## Molte pagine

`urlList` distribuisce le righe fra i worker. Dopo un altro stage che produce molte righe aggiungi [`repartition`](./stages#repartition), così le letture successive girano in parallelo.
