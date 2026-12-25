---
title: Piani e prezzi
description: "Piani, crediti, prezzi a consumo per AI, calcolo, proxy e storage, e come le app fissano il prezzo dei propri crediti."
---

# Piani e prezzi

Paghi un piano mensile. Con il SaaS paghi anche quello che le esecuzioni usano, in crediti prepagati. Con il BYOC paghi invece direttamente il tuo fornitore cloud. I prezzi sono al netto dell'IVA dove si applica.

## Piani

| Piano | Prezzo al mese | Modalità | A cosa serve |
|---|---|---|---|
| Starter | 9 € | SaaS | Tutta la piattaforma, con al massimo 5 macchine alla volta. |
| Growth | 99 € | SaaS o BYOC | Fino a 10 macchine alla volta, agenti che lavorano in background. |
| Pro | 299 € | SaaS o BYOC | Fino a 25 macchine alla volta, team di agenti, estensioni Python e plugin. |
| App Hosting | 19 € | Il tuo account cloud | [Ospitare le tue applicazioni](./app-hosting). |
| App Hosting Plus | 79 € | Il tuo account cloud | Lo stesso, per sistemi più grandi. |
| Kubernetes gestito, SaaS | 199 € per nodo | SaaS | Un cluster dedicato sul nostro cloud. I nodi si pagano al costo più il 30%. |
| Kubernetes gestito, BYOC | 149 € per nodo | BYOC | Un cluster dedicato nel tuo account cloud. I nodi li paghi al tuo fornitore. |

Starter, Growth e Pro si acquistano nella console, in **Billing › Pricing**. App Hosting e Kubernetes gestito si attivano [su richiesta](https://www.webrobot.eu/it/contact). BYOC Hard, sui tuoi server, non ha un prezzo pubblico.

La piattaforma e i suoi prezzi sono self-service: in ogni piano l'assistenza è data dall'assistente AI nella console. Se vuoi che qualcuno lavori sul tuo caso, [prenota una call](https://rogergiuffre.com/it#book) per una consulenza mirata, con un prezzo a parte.

## Crediti

**1 credito = 0,01 €.** I crediti si comprano in anticipo in **Billing**, e ogni esecuzione scala quello che ha usato. Nel SaaS la regola è la stessa per ogni tipo di consumo:

> crediti = nostro costo dal fornitore × 1,30 ÷ 0,01 €, arrotondati per eccesso

Quando il saldo finisce le nuove esecuzioni sono rifiutate con un 402, finché non aggiungi crediti.

### Modelli AI

Prezzi di listino del fornitore, in dollari per milione di token, prima del 30%. La conversione è a 0,92 euro per dollaro.

| Modello | Input | Output |
|---|---|---|
| Haiku 4.5 | 1 $ | 5 $ |
| Haiku 5.5 | 0,10 $ | 0,50 $ |
| Haiku 5.5, prompt oltre 100.000 token | 0,50 $ | 2,50 $ |
| Sonnet 5.5, Sonnet 5.6 | 2 $ | 10 $ |
| Opus 5.5, Opus 5.6 | 4 $ | 20 $ |
| Fable 5.2 | 8 $ | 40 $ |

Con [la tua chiave](./credentials#modelli) paghi il fornitore e per i token non si scalano crediti.

### Calcolo, proxy e storage

| Voce | Nostro costo | Come si misura |
|---|---|---|
| Esecuzione nel nostro cluster | 0,0475 € l'ora | Durata dell'esecuzione. |
| Macchina | circa 0,06, 0,11 o 0,16 € l'ora, secondo la [taglia](./delivery-modes#taglia-delle-macchine) | Ogni ora iniziata della vita della macchina, dalla creazione all'eliminazione. |
| Proxy residenziale | 1 $ per GB | Dati trasferiti. |
| Storage | 0,0065 € per GB al mese | Spazio occupato dai tuoi file, misurato una volta al giorno. I giorni si sommano e scala un credito quando il conto arriva a un credito intero. |

Una macchina esiste da poco prima dell'esecuzione a poco dopo, e il fornitore fattura ore intere: molte esecuzioni brevissime costano più di una lunga.

### Esempio

Un agente su Sonnet 5.6 legge 200.000 token e ne scrive 10.000:

- input 0,2 × 2 $ = 0,40 $, output 0,01 × 10 $ = 0,10 $, totale 0,50 $;
- in euro 0,50 × 0,92 = 0,46 €; con il 30%, 0,598 €;
- **60 crediti**.

## Stimare e controllare

- `POST /webrobot/api/credits/estimate` dà una stima prima di un'esecuzione.
- `GET /webrobot/api/credits/usage` elenca il consumo di ogni esecuzione, e **Billing** mostra lo stesso.
- Dai agli agenti un [budget](../agents/runs#avviare), e agli addestramenti un [limite di ore](../models/fine-tuning).

## I crediti dentro le tue app

Le app fatte con l'App Builder possono vendere crediti ai **propri** utenti. Il prezzo di quei crediti lo decidi tu. Quando un'esecuzione si paga a consumo, l'app prende il suo costo a prezzo di listino e aggiunge un ricarico del **35%** se non indichi altro; lo cambi con [`billing.metering.markupPct`](../app-builder/billing).

I tuoi utenti pagano sul tuo conto Stripe. La tua organizzazione paga a WebRobot il consumo come descritto sopra.
