---
title: Cos'è WebRobot
description: "Le parti della piattaforma WebRobot e come lavorano insieme: pipeline di dati, dataset, modelli, agenti e app."
---

# Cos'è WebRobot

WebRobot è l'infrastruttura di un laboratorio di AI: le parti che servono per passare da dati grezzi a un prodotto AI funzionante, con un solo account, un solo modello di permessi e una sola API.

| Parte | Cosa fa |
|---|---|
| [Pipeline di dati](../etl/pipelines) | Leggono pagine web, documenti, database, file e API; estraggono e puliscono i campi; scrivono un dataset. Girano su Apache Spark. |
| [Dataset](../etl/datasets) | I file che carichi e il risultato di ogni esecuzione. Si interrogano con SQL. |
| [Modelli](../models/fine-tuning) | Fine-tuning di modelli a pesi aperti sui tuoi dataset, serviti da un [gateway](../models/gateway) compatibile con OpenAI. |
| [Agenti](../agents/profiles) | Agenti singoli o in team che lavorano sui tuoi dati con gli strumenti che autorizzi, a richiesta, a orari o a un evento. |
| [App](../app-builder/) | App web costruite attorno agli agenti, descritte da un manifest e pubblicate a un indirizzo proprio. |

Un progetto tipico le usa in quest'ordine: una pipeline raccoglie annunci ogni notte, un agente legge le righe nuove e scrive un report, un'app mostra il report ai clienti. Puoi anche usare una parte sola.

## Come si usa

- **Console** su [www.webrobot.eu](https://www.webrobot.eu/it): editor visuali per pipeline, agenti e app, più dati, utenti e pagamenti.
- **API REST** su `https://api.webrobot.eu/api`: vedi [Basi dell'API](../reference/api-basics) e il [riferimento](../reference/api).
- **Server MCP** e [plugin per Claude](../integrations/claude-plugin): costruisci ed esegui da un assistente AI.
- **Riga di comando**: la [WebRobot CLI](https://github.com/WebRobot-Ltd/WebRobot-CLI).

## Dove gira

Normalmente tutto gira sul nostro cloud (SaaS) e paghi quello che usi. Con il BYOC le macchine che fanno il lavoro nascono nel tuo account cloud e paghi direttamente il fornitore. Il prodotto è lo stesso: vedi [SaaS e BYOC](../platform/delivery-modes).

## Prossimo passo

[Esegui la prima pipeline](./quickstart), oppure leggi prima i [concetti di base](./concepts).
