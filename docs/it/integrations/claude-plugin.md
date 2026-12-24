---
title: Plugin per Claude
description: "Installare il plugin WebRobot per Claude Code e costruire pipeline, agenti e app descrivendoli."
---

# Plugin per Claude

Il plugin WebRobot per Claude Code collega il [server MCP](./mcp) e aggiunge skill che spiegano a Claude come funziona la piattaforma.

## Installazione

In Claude Code:

```text
/plugin marketplace add WebRobot-Ltd/claude-code-webrobot-skills
/plugin install webrobot@webrobot
```

Claude Code chiede la **WebRobot API key**: incolla `key_id:secret` come lo mostra la console (**Build › Developer › API**). Per cambiarla apri `/plugin`, scegli `webrobot` e modifica la configurazione. `/mcp` mostra se il server è collegato.

Poi chiedi: "A quale organizzazione WebRobot sono collegato?"

## Le skill

| Skill | Aiuta con |
|---|---|
| `webrobot-overview` | Cosa fa la piattaforma e quale parte usare. |
| `webrobot-setup` | La connessione e la scelta dello strumento giusto. |
| `webrobot-pipeline` | Costruire, verificare ed eseguire [pipeline](../etl/pipelines). |
| `webrobot-python-extension` | Scrivere e verificare [estensioni Python](../etl/python-extensions). |
| `webrobot-datasets` | Caricamenti e [SQL](../etl/datasets). |
| `webrobot-agents` | [Profili di agente](../agents/profiles), esecuzioni e orari. |
| `webrobot-fine-tuning` | [Addestrare](../models/fine-tuning) e servire modelli. |
| `webrobot-app-builder` | [App](../app-builder/): manifest, anteprima, pubblicazione. |
| `webrobot-app-hosting` | [Sistemi ospitati](../platform/app-hosting). |

## Una prova

> Costruisci una pipeline che legge titoli e prezzi delle prime cinque pagine di books.toscrape.com, eseguila e mostrami i dieci libri più cari.

Claude scrive lo YAML, lo verifica, chiede conferma prima di eseguire e interroga il risultato.

## Limiti

- Le pipeline leggono pagine pubbliche via HTTP semplice. Le sorgenti che richiedono un browser si configurano nella console.
- Chiavi, utenti, pagamenti e credenziali si gestiscono nella console, non dal plugin.

## Se qualcosa non funziona

| Sintomo | Rimedio |
|---|---|
| 401 a ogni chiamata | La chiave manca, è revocata o non è nella forma `key_id:secret`. |
| 403 | Il ruolo della chiave non lo permette. |
| 402 | Crediti finiti, o limite del piano. |
