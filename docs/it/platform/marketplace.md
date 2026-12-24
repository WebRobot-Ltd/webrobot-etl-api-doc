---
title: Marketplace
description: "Usare profili di agente, pipeline e plugin fatti da altri, o pubblicare i propri."
---

# Marketplace

Il Marketplace raccoglie profili di agente, pipeline e pacchetti di plugin fatti da WebRobot e da altre organizzazioni. Lo trovi nella console, e la parte pubblica si può consultare [senza un account](https://www.webrobot.eu/marketplace).

## Usare un elemento

**Profili di agente e pipeline** si clonano nella tua organizzazione. Il clone gira sui tuoi crediti o sul tuo cloud, con le tue credenziali; se il profilo ha variabili, le compili durante la clonazione. Alcuni cloni sono bloccati: puoi eseguirli ma non cambiarne le istruzioni.

**I plugin** si installano per la tua organizzazione e aggiungono [stage](../etl/plugins) al motore delle pipeline.

Prima di eseguire un elemento leggi cosa fa e quali strumenti o credenziali richiede, come faresti con qualunque software di terzi.

## Pubblicare un agente

1. Prova il [profilo](../agents/profiles) nella tua organizzazione e sposta tutto ciò che è personale in `variables`.
2. Crea la scheda: titolo, descrizione, categoria. Nasce come `draft`.
3. Inviala in approvazione (`pending_approval`). WebRobot la esamina.
4. Una volta `approved` è visibile agli altri. Una scheda può poi diventare `deprecated`.

Non lasciare mai chiavi, nomi di clienti o indirizzi privati in un profilo che pubblichi.

## Prezzi

Un elemento può essere gratuito o a pagamento. I plugin possono avere un prezzo per chiamata, per mille record, per minuto d'uso o al mese. Il consumo dell'esecuzione è a parte, come descritto in [Piani e prezzi](./plans).
