---
title: Approvazione umana
description: "Far porre a un agente o a un flusso una domanda a una persona su Telegram, Slack o Discord e attendere la risposta."
---

# Approvazione umana

Alcuni passi richiedono una persona: inviare un'email, spendere denaro, pubblicare. Un'esecuzione può fare una domanda, attendere e proseguire con la risposta.

## Dove arriva la domanda

Un admin collega un canale una volta, come [credenziale](../platform/credentials):

| Canale | Credenziale |
|---|---|
| Telegram | Il bot della tua organizzazione. |
| Slack o Discord | L'indirizzo di un webhook in entrata. |

Ogni domanda ha anche un link per rispondere. Se nessun canale è collegato, si risponde da quel link.

## Chiedere e attendere

```bash
curl -s https://api.webrobot.eu/api/webrobot/api/hitl/ask \
  -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" \
  -d '{"question": "Send the offer to 12 customers?", "context": "Draft: …", "channel": "auto", "timeoutSec": 900}'
```

`channel` è `auto`, `telegram` o `webhook`. `timeoutSec` è per quanto tempo la domanda resta aperta: 300 secondi se non lo indichi, 1.800 al massimo. La risposta torna subito con `request_id`, `answer_link` e lo stato della consegna.

Poi attendi, a passi di 50 secondi al massimo, finché lo stato non è più `pending`:

```bash
curl -s -X POST "https://api.webrobot.eu/api/webrobot/api/hitl/$REQUEST_ID/await?timeoutSec=50" \
  -H "X-API-Key: $WEBROBOT_KEY"
```

## In un agente

Autorizza le stesse operazioni come strumenti e scrivi la regola nelle istruzioni, per esempio: "Prima di inviare qualcosa chiedi l'approvazione, e fermati se la risposta non è sì". Una risposta mancante vale come un no.

Un'istruzione è seguita dal modello, non imposta. Quando un'azione deve essere impossibile senza approvazione, non dare all'agente lo strumento che la compie: falla eseguire al tuo flusso dopo la risposta.

## In un'app

L'App Builder ha le approvazioni con una pagina per chi decide, un ruolo che può decidere e una scadenza: vedi [Agenti e automazioni](../app-builder/agents).
