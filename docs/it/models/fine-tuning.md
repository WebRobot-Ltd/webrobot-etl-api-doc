---
title: Fine-tuning
description: "Addestrare un modello a pesi aperti su un dataset con LoRA, QLoRA o fine-tuning completo, con un tetto di spesa e una valutazione."
---

# Fine-tuning

Il fine-tuning insegna a un modello a pesi aperti un compito preciso a partire dai tuoi esempi: classificare, estrarre, riscrivere nel tuo stile. Il risultato è un piccolo adattatore che puoi [servire](./gateway#servire-un-modello-a-pesi-aperti).

La piattaforma esegue tutta la catena: lancia la pipeline se serve, trasforma le righe in esempi, addestra su una GPU a noleggio e confronta il modello addestrato con l'originale.

Nella console, **Models → New fine-tuning** è un wizard in sei passi: modello, dati, esempi, addestramento, GPU con il costo orario, riepilogo. Il wizard addestra modelli linguistici (completo, LoRA, QLoRA); immagini, musica ed embedding lì sono in lavorazione. Lo stesso piano si può scrivere come manifest.

## Il manifest

```yaml
apiVersion: webrobot.eu/v1
kind: FineTuning
metadata:
  name: book-genre-classifier
spec:
  data:
    job: ref:books-job
    run: auto
  examples:
    prompt: "Classify the genre of this book. Answer with the genre only.\nTitle: {title}\nDescription: {description}"
    response: "{category}"
    validation: 0.1
    maxRows: 5000
  model:
    base: Qwen/Qwen3-0.6B
    method: lora
    r: 16
    alpha: 32
    epochs: 3
  compute:
    engine: runpod
    gpu: ["NVIDIA RTX A5000", "NVIDIA RTX 4000 Ada Generation", "NVIDIA RTX A4000"]
    hours: 0.5
  evaluate: true
```

| Chiave | Significato |
|---|---|
| `data.job` o `data.dataset` | Da dove vengono le righe. `run` è `auto` (esegue il job solo se non ha un output), `always` o `never`. |
| File di `data` | L'uscita di una pipeline, oppure un dataset caricato in Parquet, CSV, TSV, JSON o JSONL. |
| `examples.prompt`, `examples.response` | Un esempio per riga. Le parole fra graffe sono colonne del dataset. |
| `examples.teacher` | Al posto di `response`: le risposte le scrive un modello, con `model` e `instruction`. |
| `examples.validation` | La quota di esempi tenuta da parte per la valutazione. |
| `model.base` | L'id Hugging Face di un modello a pesi aperti. |
| `model.method` | `lora`, `qlora` (meno memoria GPU) o `full`. |
| `compute.gpu` | GPU in ordine di preferenza: se la prima non è disponibile si prova la successiva. |
| `compute.hours` | La durata massima di ogni fase. Da qui si calcola il tetto di spesa. |

::: warning Controlla licenza e condizioni
Usa un modello di base la cui licenza permetta il tuo uso, e dati di addestramento che hai il diritto di usare. Alcuni fornitori vietano di addestrare altri modelli sulle risposte dei propri: controlla prima di scegliere un `teacher`.
:::

## Chi paga la GPU

- **Piani a crediti**: in arrivo. La GPU sarà nostra, senza nulla da collegare, e il suo tempo sarà scalato in crediti.
- **Piani BYOC**: la GPU gira nel tuo account RunPod, che ti fattura direttamente.

Per collegare RunPod:

1. Crea un account su RunPod e aggiungi credito in **Billing**. Senza saldo le GPU non partono.
2. In [Credentials → API Keys](https://console.runpod.io/user/credentials) crea una chiave con permesso **All**.
3. Nella console apri **Cloud Credentials**, scegli RunPod e incolla la chiave in **API Key**. Lascia vuoti gli altri campi.

In un manifest indica la chiave con `compute.credential`, cioè l'id mostrato in Cloud Credentials.

## I passi

1. **Verifica.** `POST /webrobot/api/manifest/validate` restituisce il tetto di spesa e segnala le colonne che non esistono.
2. **Applica.** `POST /webrobot/api/manifest/apply` registra l'addestramento e ne restituisce l'id. Non parte nulla e non si spende nulla.
3. **Avvia.** `POST /webrobot/api/fine-tuning/{id}/start`. Se paghi in crediti, il saldo deve coprire il tetto.
4. **Segui.** `GET /webrobot/api/fine-tuning/{id}`: `pending`, `etl`, `preparing`, `training`, `evaluating`, poi `completed`, `failed` o `cancelled`.
5. **Confronta.** La valutazione riporta i punteggi del modello originale e di quello addestrato sugli esempi tenuti da parte. Se quello addestrato non è migliore, di solito aiutano più esempi più puliti che più epoche.
6. **Servi** l'adattatore dal [gateway](./gateway#servire-un-modello-a-pesi-aperti).

`POST /webrobot/api/fine-tuning/{id}/cancel` ferma un addestramento. Il tempo già usato si paga.

## Buoni esempi

- Guarda le righe prima di addestrare: le etichette sbagliate si imparano così come sono.
- Tieni il prompt identico a quello che userai dopo.
- Parti da un modello piccolo e poche centinaia di esempi puliti, leggi la valutazione, poi cresci.

## Musica

Con `model.type: music` la stessa catena addestra un adattatore di stile per **ACE-Step 1.5**, un modello musicale a pesi aperti, da registrazioni raccolte con lo stage [`downloadMedia`](../etl/stages#downloadmedia). Usa solo registrazioni di pubblico dominio o con una licenza che lo permette. La valutazione fornisce coppie di brani da ascoltare.
