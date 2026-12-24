---
title: Sicurezza
description: "Come sono protetti accessi, isolamento, segreti e pacchetti, cosa non c'è, e come segnalare un problema."
---

# Sicurezza

Questa pagina è un riassunto per chi costruisce sulla piattaforma. La descrizione completa e datata è nella [pagina sulla sicurezza](https://www.webrobot.eu/trust/security) del sito (in inglese).

## Accesso

- Le password sono conservate come hash. Le sessioni usano un token firmato in un cookie che gli script non possono leggere.
- L'autenticazione a due fattori è obbligatoria per gli admin.
- Ruolo e organizzazione si controllano sul server a ogni richiesta. I dati di un'altra organizzazione risultano come se non esistessero.
- Le chiavi API appartengono a una sola organizzazione, possono avere una scadenza e si possono revocare. Il segreto si vede una volta sola.

## Isolamento

- Le macchine delle esecuzioni nascono per l'esecuzione e si eliminano alla fine.
- Con il [BYOC o un cluster dedicato](./delivery-modes) l'elaborazione resta nel perimetro che scegli.
- Il traffico fra i nodi viaggia su una rete cifrata.

## Dati e segreti

- L'infrastruttura principale è nell'Unione Europea. Funzioni facoltative come modelli linguistici, fine-tuning e indicizzazione di documenti possono coinvolgere fornitori fuori dall'Unione: il sito elenca i [sub-responsabili](https://www.webrobot.eu/trust/sub-processors).
- Le credenziali sono conservate cifrate.
- Le estensioni Python girano senza accesso a file, rete o credenziali.

## Pacchetti

I pacchetti di plugin pubblicati nel Marketplace sono analizzati alla ricerca di malware e vulnerabilità note prima dell'approvazione. Un pacchetto che non si è potuto analizzare non può essere approvato.

## Agenti

- Gli agenti possono chiamare solo gli strumenti che autorizzi, e la piattaforma fa rispettare la lista.
- Imposta un budget e un numero massimo di turni per ogni esecuzione.
- Il testo che un agente legge da pagine, documenti o messaggi può contenere istruzioni scritte da altri. Non dare strumenti che inviano, pubblicano o eliminano agli agenti che leggono questi testi, oppure metti una [persona](../agents/approval) nel mezzo.

## Cosa non c'è

Non c'è una certificazione ISO 27001 o SOC 2, né un single sign-on aziendale. Se uno di questi è un requisito, dillo prima di iniziare.

## Segnalare una vulnerabilità

Scrivi a [security@webrobot.eu](mailto:security@webrobot.eu).
