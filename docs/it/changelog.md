---
title: Novità
description: "Cosa è cambiato in questa documentazione e dove sono finite le pagine del sito precedente."
---

# Novità

## Dicembre 2026: nuova documentazione

La documentazione è stata riscritta sulla piattaforma com'è oggi, in inglese e in italiano.

**Sezioni nuove**: agenti, App Builder, modelli, MCP e plugin per Claude, SaaS e BYOC, piani e crediti, organizzazioni e ruoli, App Hosting.

**Riscritti**: la guida alle pipeline, l'elenco degli stage (verificato sul motore), gli esempi e il riferimento API, che ora contiene solo le operazioni destinate ai clienti.

### Se usavi le pagine precedenti

| Prima | Ora |
|---|---|
| Costruire una pipeline | [YAML delle pipeline](./etl/pipelines) e l'[Avvio rapido](./guide/quickstart) |
| Stage delle pipeline | [Elenco degli stage](./etl/stages) |
| Esempi e guide verticali | [Esempi](./etl/examples) |
| Plugin, partner tecnici | [Plugin](./etl/plugins) |
| Fine-tuning di LLM | [Fine-tuning](./models/fine-tuning) |
| Osservabilità e metriche | [Progetti, job e orari](./etl/jobs) |
| Implementazioni future | Rimossa: queste pagine descrivono ciò che esiste |

I vecchi indirizzi portano alle pagine nuove. La versione greca non è più disponibile.

### Cambiamenti nelle pipeline

- Più sorgenti stanno in una sola pipeline, con [`sources`, `combine` e `match`](./etl/multi-source), al posto di `store` e `union_with`, che funzionano ancora.
- Le statistiche pubbliche (Eurostat, ISTAT, OCSE, Banca Mondiale, FRED, Banca d'Italia) e Overpass sono stage del [plugin di arricchimento](./etl/stages#plugin-di-arricchimento). I vecchi nomi che finivano in `API`, come `eurostatAPI`, non sono più nel motore.
- `propertyCluster` è stato sostituito da `propertyClusterML`.
