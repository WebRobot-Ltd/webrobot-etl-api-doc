---
title: Server MCP
description: "Collegare un client MCP a WebRobot: indirizzi, autenticazione, strumenti e limiti."
---

# Server MCP

Le operazioni della piattaforma sono disponibili come strumenti con il [Model Context Protocol](https://modelcontextprotocol.io). Un assistente può costruire una pipeline, eseguirla, interrogare i dati e avviare un agente, con i permessi della tua chiave API.

## I server

| Indirizzo | Per chi |
|---|---|
| `https://mcp-data.webrobot.eu/mcp` | Chiunque abbia una chiave API. È quello del [plugin per Claude](./claude-plugin). |
| `https://mcp-pro.webrobot.eu/mcp` | Le organizzazioni abilitate all'insieme completo di strumenti. |

Entrambi usano streamable HTTP e l'header `X-API-Key: key_id:secret`.

```json
{
  "mcpServers": {
    "webrobot": {
      "type": "http",
      "url": "https://mcp-data.webrobot.eu/mcp",
      "headers": { "X-API-Key": "key_id:secret" }
    }
  }
}
```

Per provare la connessione chiama `getCurrentUser`: restituisce utente, organizzazione e ruolo.

## Quale usare

Parti da `mcp-data`. Copre progetti, job, pipeline, dataset e SQL, agenti, fine-tuning, gateway, app e App Hosting. Ha due limiti:

- le pipeline leggono pagine pubbliche via HTTP semplice, senza stage con browser;
- i profili di agente possono indicare solo i server di strumenti di WebRobot.

`mcp-pro` ha tutti gli strumenti, senza questi limiti. Se la tua organizzazione non è abilitata ricevi un errore di autorizzazione: [scrivici](https://www.webrobot.eu/it/contact).

## Permessi

Gli strumenti fanno quello che può fare la chiave, e niente di più: quella di un viewer legge, quella di un developer costruisce ed esegue. Ogni strumento resta dentro l'organizzazione della chiave. Per un assistente crea una chiave separata, con una scadenza.

Alcuni strumenti usano i tuoi crediti o il tuo cloud: eseguire job e agenti, addestrare e servire modelli. Per questi lascia attiva la conferma del tuo client.

## MCP dentro WebRobot

- Un [profilo di agente](../agents/profiles#dati-e-strumenti) elenca i server MCP che i suoi agenti possono usare.
- Un'[app](../app-builder/agents) può aggiungere server MCP esterni ai propri agenti.
