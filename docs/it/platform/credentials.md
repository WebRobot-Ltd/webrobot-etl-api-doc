---
title: Credenziali
description: "Conservare le chiavi per modelli, cloud, servizi dati e notifiche, e scegliere chi paga l'uso dell'AI."
---

# Credenziali

Le credenziali sono le chiavi degli altri servizi che servono alle tue esecuzioni. Un admin le aggiunge in **Infrastructure › Cloud & Clusters › Cloud Credentials**, le prova con **Test**, e pipeline, agenti e app le usano per riferimento.

Sono conservate cifrate e appartengono alla tua organizzazione. Non scrivere chiavi in pipeline, prompt o manifest delle app: chi può leggere quelli può leggere la chiave.

## Cosa si può conservare

| Gruppo | A cosa serve |
|---|---|
| Infrastruttura cloud | Macchine per le esecuzioni [BYOC](./delivery-modes#configurare-il-byoc) e i sistemi ospitati. |
| Fornitori di AI | Agenti, stage con modello linguistico, gateway, GPU. |
| Piattaforme dati | Indici di conoscenza, database e data warehouse. |
| Ricerca e social | API ufficiali di motori di ricerca e social network. |
| Dati finanziari | Servizi di dati di mercato. |
| Notifiche | Il bot Telegram o il webhook per l'[approvazione umana](../agents/approval). |

## Modelli

L'uso dell'AI si paga in due modi:

- **Con la tua chiave.** Aggiungi la credenziale del fornitore di AI. Il fornitore fattura direttamente a te.
- **Con la nostra, in crediti.** Nei piani SaaS, senza una chiave tua, il consumo si scala dai crediti al [prezzo di listino più il 30%](./plans#modelli-ai).

Se nessuna delle due è disponibile l'esecuzione viene rifiutata, con un messaggio che dice che manca un fornitore di AI.

## API

`/webrobot/api/cloud-credentials` elenca, crea, modifica, elimina e prova le credenziali. Tutto tranne la lettura richiede il ruolo admin. Vedi il [riferimento API](../reference/api).

## Buone abitudini

- Crea una chiave solo per WebRobot, con i permessi minimi che bastano.
- Imposta un limite di spesa presso il fornitore, quando lo offre.
- Quando una persona con accesso a una chiave se ne va, sostituisci la chiave presso il fornitore e aggiorna la credenziale.
