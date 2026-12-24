---
title: Plugin
description: "Aggiungere stage al motore delle pipeline: quali plugin ci sono, come si abilitano e quando scegliere un plugin o un'estensione Python."
---

# Plugin

Un plugin aggiunge stage al motore delle pipeline. Una volta abilitato per la tua organizzazione, i suoi stage si usano come quelli integrati.

## Vedere quelli che hai

- Nella console, il catalogo degli stage del Pipeline Designer.
- Con l'API: `GET /webrobot/api/catalog/stages`, filtrato per `plugin_id` o `stage_name`. Ogni voce riporta gli argomenti in ordine di posizione e una descrizione.

L'[elenco degli stage](./stages) copre quelli integrati e quelli del plugin di arricchimento, che aggiunge alle tue righe statistiche pubbliche, geografia, meteo e dati aziendali.

## Estensione o plugin

| | [Estensione Python](./python-extensions) | Plugin |
|---|---|---|
| Scritta in | Python, dentro la pipeline | Scala, sull'interfaccia degli stage del motore, in un JAR |
| Vede | Una riga, o la tabella | Rete, storage e le tue credenziali |
| Condivisa con | Una pipeline | Molte pipeline e organizzazioni |
| Si modifica | Nello YAML | Pubblicando una nuova versione |

Parti da un'estensione. Passa a un plugin quando più pipeline hanno bisogno della stessa logica, o quando deve chiamare un sistema esterno.

Un caso intermedio non richiede codice: [`httpSource`](./stages#httpsource) legge la maggior parte delle API JSON da una descrizione nello YAML.

## Installarne o pubblicarne uno

I plugin si distribuiscono come pacchetti nel [Marketplace](../platform/marketplace). Ogni pacchetto viene analizzato prima dell'approvazione. Per pubblicare un plugin, o farne costruire uno per i tuoi dati, [contattaci](https://www.webrobot.eu/it/contact).
