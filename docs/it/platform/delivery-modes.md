---
title: SaaS e BYOC
description: "Dove gira il lavoro e chi paga le macchine: il cloud di WebRobot, il tuo account cloud o un cluster dedicato."
---

# SaaS e BYOC

Console, API e funzioni sono le stesse in ogni modalità. Cambia dove stanno le macchine e chi le paga.

| | SaaS | BYOC (il tuo cloud) |
|---|---|---|
| Macchine per le esecuzioni | Nostre, create per l'esecuzione e poi eliminate | Create nel **tuo** account cloud, poi eliminate |
| Paghi a WebRobot | Il piano, più il consumo in crediti | Il piano |
| Paghi al fornitore | Niente | Le macchine, direttamente, al suo prezzo |
| Archivio dei risultati | Nostro, pagato in crediti per lo spazio occupato | Il **tuo** object storage, o il nostro pagato in crediti |
| Ricarico sul consumo | 30% sul nostro costo | Nessuno sulle tue macchine |
| Dove avviene l'elaborazione | Sul nostro cloud, nell'Unione Europea | Nell'account e nella regione che scegli |
| Piani | Starter, Growth, Pro, Kubernetes gestito | Growth, Pro, Kubernetes gestito |

## Configurare il BYOC

1. Crea un token API nella console del tuo fornitore cloud. Per le macchine delle esecuzioni è supportato Hetzner Cloud; per altri fornitori [scrivici](https://www.webrobot.eu/it/contact).
2. Un admin lo salva in **Infrastructure › Cloud Credentials** e lo prova con **Test**.
3. Scegli quella credenziale, il numero di macchine e la loro durata come preferenza per le esecuzioni.

Da quel momento `execute` non richiede altro: le macchine si creano, fanno il lavoro e si eliminano. Metti in conto qualche minuto all'inizio di ogni esecuzione. Le trovi nella fattura del tuo fornitore.

Il numero di macchine contemporanee dipende dal [piano](./plans).

### Archivio dei risultati

Con il BYOC i risultati possono restare nel tuo account. Consigliamo **Hetzner Object Storage**: stesso account e stesso progetto delle macchine, una sola fattura. Il token API delle macchine non lo apre: servono le chiavi S3, da creare nello stesso progetto in **Security › S3 Credentials**.

1. Crea un bucket privato e una coppia di chiavi S3 ([passo per passo](https://www.webrobot.eu/it/byoc/hetzner-token#storage)).
2. Salvale in **Infrastructure › Cloud Credentials** come **Hetzner Object Storage**, con l'indirizzo della sede come endpoint.
3. Nella stessa pagina, sotto **Where the results are stored**, scegli la chiave e scrivi il nome del bucket. Prima di salvare scriviamo, leggiamo e cancelliamo un piccolo file di prova.

Da quel momento ogni esecuzione salva lì i risultati, e li interroghi come sempre. I file che carichi tu restano sul nostro archivio.

Una singola pipeline può usare un altro tuo bucket indicandolo nel suo output:

```yaml
output:
  path: s3a://my-bucket/results
  storage_type: HETZNER_OBJ
  cloud_credential_id: 123
```

Se non scegli un bucket, i risultati restano sul nostro archivio e lo spazio si [paga in crediti](./plans), misurato una volta al giorno. Funziona allo stesso modo con gli altri servizi compatibili S3 dell'elenco.

### Taglia delle macchine

Le macchine di pipeline e agenti hanno tre taglie, sia con il BYOC sia sul nostro cloud:

| Taglia | Core | Memoria | Prezzo all'ora, circa |
|---|---|---|---|
| `small` | 4 | 8 GB | 0,06 € |
| `standard` (predefinita) | 8 | 16 GB | 0,11 € |
| `large` | 12 | 24 GB | 0,16 € |

- **Per l'organizzazione**: un amministratore sceglie la taglia predefinita nella console, oppure con `PUT /webrobot/api/organizations/{id}/byoc-soft` e `{"vm_size": "small"}`.
- **Per una singola esecuzione**: sceglila nella finestra di avvio, oppure invia `"vmSize": "large"` nel corpo di `execute` o dell'avvio dell'agente.

Una pipeline avviata da un agente usa la taglia dell'esecuzione di quell'agente, se non ne indica una propria. `GET /webrobot/api/credits/vm-sizes` restituisce le taglie con i prezzi correnti, in euro e in crediti.

`small` va bene per i lavori leggeri. Se un'esecuzione si ferma per mancanza di memoria, usa `standard`. Se un'altra tua esecuzione sta usando macchine più piccole, quella che ne chiede di più grandi viene rifiutata con codice 409: attendi che la prima finisca.

### Macchine che restano accese

Le macchine di pipeline e agenti si eliminano a fine lavoro. Queste invece restano accese finché non le togli tu, e il fornitore te le fattura per tutto il tempo:

| | Quali macchine | Come si spengono |
|---|---|---|
| Chat dedicata (**AI Agent setup**) | Una, a scelta di più | **Destroy** nella stessa pagina |
| Sistemi pubblicati con App Hosting | Quelle che disegni nel sistema | **Delete cluster** nella scheda **Publish** |

Per la chat prendiamo la macchina adatta più economica in vendita in quel momento; la pagina ne mostra tipo e prezzo prima dell'avvio. La chat delle app create con App Builder usa una macchina solo durante gli orari di servizio.

### Immagini private in App Hosting

Le immagini pubbliche non richiedono nulla. Per quelle private consigliamo **GitHub Packages**:

1. Pubblica l'immagine su `ghcr.io/tuo-utente/tua-app:1.0`.
2. Su GitHub crea un *personal access token (classic)* con il solo permesso `read:packages`. I token *fine-grained* non funzionano con GitHub Packages.
3. In **App Hosting › Publish** premi **GitHub Packages**, inserisci utente e token e premi **Test login**.

Puoi collegare anche Docker Hub, GitLab o un altro registry. Utente e token si salvano solo come secret nel tuo cluster, mai nel manifest. Quando un token scade, pubblica di nuovo con quello nuovo.

## Cluster dedicati

**Kubernetes gestito** dà alla tua organizzazione un cluster proprio su un servizio Kubernetes gestito, con almeno tre nodi, sul nostro cloud o sul tuo.

**BYOC Hard** installa un cluster completo, control plane compreso, su server che fornisci tu. È pensato per aziende e istituzioni con requisiti stringenti ed è disponibile su richiesta.

I cluster dedicati si attivano dopo un colloquio sui requisiti: [contattaci](https://www.webrobot.eu/it/contact). Una volta attivo, il cluster compare in **Infrastructure › My Dedicated Cluster**.

## Quale scegliere

- **SaaS** per iniziare, e per un lavoro irregolare: niente da configurare, paghi quello che usi.
- **BYOC** quando hai già un account cloud, esegui molto, o vuoi l'elaborazione nel tuo perimetro.
- **Un cluster dedicato** quando l'isolamento è un requisito o il carico è costante.
