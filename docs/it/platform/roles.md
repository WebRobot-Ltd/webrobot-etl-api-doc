---
title: Organizzazioni e ruoli
description: "Invitare persone, scegliere admin, developer o viewer, e decidere quali progetti vede ciascuno."
---

# Organizzazioni e ruoli

Tutto appartiene a un'organizzazione: persone, dati, chiavi, crediti. Due organizzazioni non vedono i dati l'una dell'altra, tranne ciò che è pubblicato nel [Marketplace](./marketplace).

## Ruoli

| | Admin | Developer | Viewer |
|---|---|---|---|
| Vede | Tutta l'organizzazione | I progetti assegnati, con i loro dataset | I progetti del cliente a cui è collegato, con i dataset e i report condivisi |
| Pipeline, job, dataset | Crea, esegue, elimina | Crea ed esegue | Legge |
| Agenti e app | Crea, esegue, mette a orario, elimina | Crea, esegue, pubblica aggiornamenti | Legge |
| Credenziali, chiavi API, utenti | Gestisce | | |
| Piano e crediti | Gestisce | | |

Le regole le controlla il server a ogni richiesta, per console, API e MCP allo stesso modo. Una chiave API ha il ruolo di chi la possiede; [`GET /auth/me`](../reference/api-basics#controllare-una-chiave) lo mostra.

## Aggiungere persone

Un admin invita per email in **Organization › Users & Access › User Invites** e sceglie il ruolo. Gli inviti in attesa si possono inviare di nuovo o ritirare.

All'inizio non è assegnato nulla: un developer senza progetti vede uno spazio vuoto. Assegna i progetti in **User Management**, o nella pagina del progetto alla voce **Assigned to**.

## Servire i tuoi clienti

Usa i viewer per dare a un cliente l'accesso ai suoi risultati:

1. Aggiungi il cliente in **Organization › Users & Access › Customers**.
2. Collega il viewer a quel cliente.
3. Scegli il cliente nella pagina di ogni progetto.

Il viewer vede allora quei progetti, i loro dataset e i report che condividi, e non può modificare nulla.

Chi usa un'**app** che hai pubblicato non è un utente della tua organizzazione: accede all'app, con i [ruoli definiti dall'app](../app-builder/auth).

## Autenticazione a due fattori

L'autenticazione a due fattori con un'app è obbligatoria per gli admin e disponibile per tutti, in **Account › Profile**.
