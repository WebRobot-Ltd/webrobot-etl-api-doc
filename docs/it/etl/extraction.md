---
title: Estrarre i campi
description: "Dalle pagine alle colonne con selettori CSS, blocchi ripetuti, testo principale o un modello linguistico."
---

# Estrarre i campi

## Una riga per pagina

`extract` aggiunge colonne alla riga della pagina. Ogni estrattore è una mappa con tre chiavi: il `selector` CSS, il metodo in `method` e il nome della colonna in `as`.

```yaml
- stage: extract
  args:
    - { selector: "h1", method: text, as: title }
    - { selector: ".price_color", method: price, as: price }
    - { selector: "img", method: "attr:src", as: image }
```

## Una riga per elemento

`flatSelect` prende il selettore del blocco ripetuto, poi gli estrattori. I selettori dei campi si cercano dentro ogni blocco.

```yaml
- stage: flatSelect
  args:
    - "article.product_pod"
    - - { selector: "h3 a", method: "attr:title", as: title }
      - { selector: ".price_color", method: text, as: price }
      - { selector: "h3 a", method: href, as: url }
```

## Metodi

| Metodo | Risultato |
|---|---|
| `text` | Il testo dell'elemento. |
| `code` | Il suo HTML. |
| `attr:<nome>` | Un attributo, per esempio `attr:title`. |
| `href`, `src` | Il link o l'indirizzo della risorsa. |
| `price` | Il prezzo trovato nel testo. |
| `boilerPipe` | Il testo principale di un articolo, senza menu e barre laterali. Si usa su `body`. |

## Selettori che durano

- Preferisci attributi stabili e classi con un significato: `[data-sku]`, `[itemprop=price]`, `article`, `.product-card`.
- Evita le posizioni (`:nth-of-type`) e i nomi di classe generati.
- Valuta il risultato, non solo il numero di righe: un selettore rotto spesso dà le righe giuste con le colonne vuote.

**Pick visually** nel Pipeline Designer scrive i selettori dagli elementi che clicchi.

## Con un modello linguistico

Quando la struttura cambia da pagina a pagina, descrivi i campi invece di selezionarli.

```yaml
- stage: iextract
  args:
    - { selector: body, method: code }
    - "Extract the product title (field: title), the brand (field: brand) and the price as a number (field: price). Empty string when missing."
    - "p_"
```

Il risultato sono `p_title`, `p_brand` e `p_price`. Dai sempre un nome ai campi con `(field: nome)` e imposta il prefisso, così gli stage successivi conoscono i nomi delle colonne.

`intelligentFlatSelect` fa lo stesso per i blocchi ripetuti. Entrambi consumano token a ogni pagina: per un sito stabile i selettori costano meno e danno sempre la stessa risposta.

## Pulire i valori

Chiudi la pipeline con `sql_query`. Le righe correnti sono la tabella `df`:

```yaml
- stage: sql_query
  args:
    - >-
      SELECT DISTINCT title, url,
      CAST(regexp_replace(price, '[^0-9.]', '') AS DOUBLE) AS price
      FROM df WHERE title IS NOT NULL
```

Mettilo dopo l'ultimo stage che legge pagine: SQL tiene le colonne selezionate e scarta le pagine. Per la logica che SQL non sa esprimere scrivi un'[estensione Python](./python-extensions).
