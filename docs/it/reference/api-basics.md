---
title: Basi dell'API
description: "Indirizzo base, autenticazione, errori e convenzioni dell'API REST di WebRobot."
---

# Basi dell'API

| | |
|---|---|
| Indirizzo base | `https://api.webrobot.eu/api` |
| Percorsi | Iniziano con `/webrobot/api/` |
| Formato | JSON in ingresso e in uscita, salvo indicazione |
| Specifica | [File OpenAPI](https://docs.webrobot.eu/openapi.json), mostrato nel [riferimento API](./api) |

## Autenticazione

Un admin crea una chiave nella console (**Build › Developer › API**). Invia l'id e il segreto, uniti dai due punti, in un solo header:

```http
GET /api/webrobot/api/auth/me HTTP/1.1
Host: api.webrobot.eu
X-API-Key: key_id:secret
```

Il segreto si vede una volta sola. Una chiave appartiene a una sola organizzazione e ha un ruolo; tutto quello che fa resta dentro quell'organizzazione. Non usarla in un browser o in un'app mobile: chiama l'API dal tuo server.

Due operazioni hanno un token proprio: il [gateway LLM](../models/gateway#ottenere-un-token) e i [trigger webhook](../agents/automation#trigger-webhook).

### Controllare una chiave

`GET /webrobot/api/auth/me` restituisce utente, organizzazione e ruolo.

## Errori

| Stato | Significato |
|---|---|
| 400 | La richiesta non è valida. Il corpo dice perché. |
| 401 | La chiave manca o è sbagliata. Di solito il valore non è `key_id:secret`. |
| 402 | Crediti finiti, o un limite del piano. |
| 403 | Il ruolo non basta. |
| 404 | Non esiste, o appartiene a un'altra organizzazione. |
| 409 | È in conflitto con qualcosa che esiste, per esempio un profilo ancora collegato a una pipeline. |

I corpi di errore sono JSON con un messaggio in `error` o `message`.

## Convenzioni

- **Le operazioni lunghe** restituiscono subito un id. I job hanno una chiamata [`wait`](../etl/jobs#eseguire-e-seguire) che risponde entro 45 secondi; per agenti e addestramenti chiedi lo stato ogni pochi secondi.
- **Gli elenchi** accettano `limit`, o `page` e `pageSize`, dove il riferimento li mostra.
- **Gli orari** usano cron a cinque campi. Quelli degli agenti sono in UTC, quelli dei progetti nel fuso che imposti.
- **Le modifiche dichiarative** passano dal [manifest](../guide/concepts#il-manifest): applicarlo due volte dà lo stesso risultato.
- In percorsi e campi `agents` indica le pipeline salvate, `agentic` gli agenti AI.

## Cosa è documentato

Il riferimento, in inglese, elenca le operazioni destinate ai clienti. Altre possono comparire nel traffico della console: sono interne e possono cambiare senza preavviso.
