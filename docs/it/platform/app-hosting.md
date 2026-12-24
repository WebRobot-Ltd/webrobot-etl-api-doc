---
title: App Hosting
description: "Eseguire le tue applicazioni, database e worker su un cluster nel tuo account cloud, descritti da un manifest."
---

# App Hosting

App Hosting esegue applicazioni comuni, come WordPress, Laravel, Next.js o un'API Node con il suo database, su un cluster nel **tuo** account cloud. Descrivi il sistema in un manifest; WebRobot crea il cluster, installa le parti e gestisce i certificati.

È un'anteprima, abilitata organizzazione per organizzazione [su richiesta](https://www.webrobot.eu/it/contact). Per le app AI costruite attorno agli agenti usa l'[App Builder](../app-builder/), che non richiede server tuoi.

## Il manifest

```yaml
apiVersion: webrobot.eu/v1alpha1
kind: SystemArchitecture
metadata: { name: shop }
spec:
  components:
    - name: web
      kind: service
      image: ghcr.io/acme/shop:1.0
      port: 3000
      expose: { domain: shop.example.com }
      env: { DATABASE_URL: "postgres://postgres:$(DB_PASSWORD)@db:5432/app" }
    - name: db
      kind: postgres
      storage: { sizeGb: 20 }
      env: { POSTGRES_DB: app }
  connections:
    - { from: web, to: db }
```

Il blocco `hosting`, con le dimensioni del cluster, lo compila la console.

| `kind` | A cosa serve |
|---|---|
| `service` | Un processo che risponde su una porta. |
| `worker` | Un processo senza porta. |
| `job`, `cron` | Un compito eseguito una volta, o a orario. |
| `postgres`, `mysql`, `redis` | Database, con immagini scelte dalla piattaforma. |

Solo i componenti uniti da una `connection` possono raggiungersi. Il primo riceve indirizzo, porta e, per i database, password del secondo, come `DB_HOST`, `DB_PORT` e `DB_PASSWORD` per un componente chiamato `db`.

I segreti compaiono nel manifest solo per nome (`secrets: [APP_KEY]`): i valori li scrivi nella console.

## Pubblicare

1. In **Build › Studio › App Hosting** scegli la credenziale cloud e descrivi il sistema, da un modello o da zero.
2. Verifica. La pagina elenca errori, avvisi e i valori da inserire.
3. Crea il cluster e pubblica.
4. Punta il tuo dominio agli indirizzi mostrati da **Check domains**. Il certificato viene emesso quando il dominio risponde.

## Costi

Il [piano](./plans) copre il servizio. Server, dischi e indirizzi te li fattura il tuo fornitore.

## Limiti attuali

- Nessun backup dei database: provvedi tu.
- I log delle applicazioni non sono nella console.
- PostgreSQL e Redis girano come istanza singola.
- Eliminare un cluster lascia i dischi nel tuo account, e continui a pagarli finché non li rimuovi.
- L'alta disponibilità richiede almeno tre nodi.
