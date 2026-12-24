---
title: Core concepts
description: "Organization, project, pipeline, job, run, dataset, agent profile and app: what each one is and how they relate."
---

# Core concepts

## The objects

| Object | What it is |
|---|---|
| **Organization** | The boundary of everything: users, keys, data, credits. An API key belongs to one organization and sees nothing else. |
| **Project** | A container for related jobs. It has a schedule and the list of people assigned to it. |
| **Pipeline** | The YAML that says what to read, how to transform it and where to write. It is saved inside a category. |
| **Job** | A pipeline made runnable: it belongs to a project and may have an input dataset. |
| **Run** | One execution of a job. The API calls it a *task* once it is recorded; an execution id identifies it while it is running. |
| **Dataset** | Rows. *Input* datasets are files you upload; *output* datasets are written by runs. |
| **Agent profile** | The definition of an agent or a team: model, instructions, tools, limits. |
| **App** | A web app around one or more agents, described by a manifest. |

::: tip "Agent" has two meanings
In the REST API and the manifest, `agents` and `spec.agent` refer to **saved pipelines**: that is where the pipeline YAML is stored. AI agents are **agent profiles**, under `/agentic`.
:::

## From pipeline to dataset

```text
Pipeline ──used by──> Job (in a Project) ──runs──> Task ──writes──> Dataset
```

An agent profile can be [linked to a pipeline](../agents/automation#after-a-pipeline), and an agent reads datasets through SQL tools.

## The manifest

You can create everything by hand in the console, or declare it in a manifest: one YAML text with several documents separated by `---`.

| `kind` | Must have | Notes |
|---|---|---|
| `Project` | `metadata.name` | |
| `Dataset` | `metadata.name` | Creates the record, not the rows. An existing dataset with that name is reused. |
| `AgenticProfile` | `metadata.name`, `spec` | See [Agent profiles](../agents/profiles). |
| `Pipeline` | `metadata.name`, `metadata.category`, `spec` | See [Pipeline YAML](../etl/pipelines). |
| `Job` | `metadata.name`, `metadata.project`, `spec.agent` | Optional `spec.input.dataset`. |
| `FineTuning` | `metadata.name`, `spec.data`, `spec.examples`, `spec.model.base` | See [Fine-tuning](../models/fine-tuning). |

Documents are applied in the order of the table, whatever their order in the text. They point at each other with `ref:<name>` or with a numeric id. Applying a manifest again updates the objects with the same name.

- `POST /webrobot/api/manifest/validate` checks names and structure and saves nothing.
- `POST /webrobot/api/manifest/apply` creates or updates. Read `errors` in the answer: one document can fail while the others succeed.

Apps have their own manifest, [`kind: VerticalApp`](../app-builder/manifest), and hosted systems use [`kind: SystemArchitecture`](../platform/app-hosting). Neither goes through `manifest/apply`.

## Credits

On SaaS plans runs are paid from a prepaid balance of credits; one credit is worth €0.01. See [Plans and prices](../platform/plans).
