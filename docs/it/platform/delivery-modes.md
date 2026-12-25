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

## Cluster dedicati

**Kubernetes gestito** dà alla tua organizzazione un cluster proprio su un servizio Kubernetes gestito, con almeno tre nodi, sul nostro cloud o sul tuo.

**BYOC Hard** installa un cluster completo, control plane compreso, su server che fornisci tu. È pensato per aziende e istituzioni con requisiti stringenti ed è disponibile su richiesta.

I cluster dedicati si attivano dopo un colloquio sui requisiti: [contattaci](https://www.webrobot.eu/it/contact). Una volta attivo, il cluster compare in **Infrastructure › My Dedicated Cluster**.

## Quale scegliere

- **SaaS** per iniziare, e per un lavoro irregolare: niente da configurare, paghi quello che usi.
- **BYOC** quando hai già un account cloud, esegui molto, o vuoi l'elaborazione nel tuo perimetro.
- **Un cluster dedicato** quando l'isolamento è un requisito o il carico è costante.
