---
title: Concetti di base
description: "Organizzazione, progetto, pipeline, job, esecuzione, dataset, profilo di agente e app: cosa sono e come si collegano."
---

# Concetti di base

## Gli oggetti

| Oggetto | Cos'è |
|---|---|
| **Organizzazione** | Il confine di tutto: utenti, chiavi, dati, crediti. Una chiave API appartiene a una sola organizzazione e non vede altro. |
| **Progetto** | Un contenitore di job collegati. Ha un orario e l'elenco delle persone assegnate. |
| **Pipeline** | Lo YAML che dice cosa leggere, come trasformarlo e dove scrivere. È salvata in una categoria. |
| **Job** | Una pipeline pronta da eseguire: appartiene a un progetto e può avere un dataset di input. |
| **Esecuzione** | Un lancio di un job. Una volta registrata, l'API la chiama *task*; mentre gira la identifica un execution id. |
| **Dataset** | Righe. Quelli di *input* sono file che carichi; quelli di *output* li scrivono le esecuzioni. |
| **Profilo di agente** | La definizione di un agente o di un team: modello, istruzioni, strumenti, limiti. |
| **App** | Un'app web attorno a uno o più agenti, descritta da un manifest. |

::: tip "Agent" ha due significati
Nell'API REST e nel manifest `agents` e `spec.agent` indicano le **pipeline salvate**: è lì che si conserva lo YAML. Gli agenti AI sono i **profili di agente**, sotto `/agentic`.
:::

## Dalla pipeline al dataset

```text
Pipeline ──used by──> Job (in a Project) ──runs──> Task ──writes──> Dataset
```

Un profilo di agente si può [collegare a una pipeline](../agents/automation#dopo-una-pipeline), e un agente legge i dataset con strumenti SQL.

## Il manifest

Puoi creare tutto a mano nella console, oppure dichiararlo in un manifest: un testo YAML con più documenti separati da `---`.

| `kind` | Obbligatori | Note |
|---|---|---|
| `Project` | `metadata.name` | |
| `Dataset` | `metadata.name` | Crea la scheda, non le righe. Un dataset esistente con quel nome viene riusato. |
| `AgenticProfile` | `metadata.name`, `spec` | Vedi [Profili degli agenti](../agents/profiles). |
| `Pipeline` | `metadata.name`, `metadata.category`, `spec` | Vedi [YAML delle pipeline](../etl/pipelines). |
| `Job` | `metadata.name`, `metadata.project`, `spec.agent` | Facoltativo `spec.input.dataset`. |
| `FineTuning` | `metadata.name`, `spec.data`, `spec.examples`, `spec.model.base` | Vedi [Fine-tuning](../models/fine-tuning). |

I documenti si applicano nell'ordine della tabella, qualunque sia l'ordine nel testo. Si richiamano fra loro con `ref:<nome>` o con un id numerico. Applicare di nuovo un manifest aggiorna gli oggetti con lo stesso nome.

- `POST /webrobot/api/manifest/validate` controlla nomi e struttura e non salva nulla.
- `POST /webrobot/api/manifest/apply` crea o aggiorna. Leggi `errors` nella risposta: un documento può fallire mentre gli altri riescono.

Le app hanno un manifest proprio, [`kind: VerticalApp`](../app-builder/manifest), e i sistemi ospitati usano [`kind: SystemArchitecture`](../platform/app-hosting). Nessuno dei due passa da `manifest/apply`.

## Crediti

Nei piani SaaS le esecuzioni si pagano da un saldo prepagato di crediti; un credito vale 0,01 €. Vedi [Piani e prezzi](../platform/plans).
