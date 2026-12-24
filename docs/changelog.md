---
title: Changes
description: "What changed in this documentation and where the pages of the previous site went."
---

# Changes

## December 2026: new documentation

The documentation was rewritten for the platform as it is today, in English and Italian.

**New sections**: agents, App Builder, models, MCP and the Claude plugin, SaaS and BYOC, plans and credits, organizations and roles, App Hosting.

**Rewritten**: the pipeline guide, the stage reference (checked against the engine), the examples and the API reference, which now lists only the operations meant for customers.

### If you used the previous pages

| Before | Now |
|---|---|
| Build a pipeline | [Pipeline YAML](./etl/pipelines) and the [Quickstart](./guide/quickstart) |
| Pipeline stages | [Stage reference](./etl/stages) |
| Pipeline examples and vertical guides | [Examples](./etl/examples) |
| Plugins, technical partners | [Plugins](./etl/plugins) |
| LLM fine-tuning | [Fine-tuning](./models/fine-tuning) |
| Observability and metrics | [Projects, jobs and schedules](./etl/jobs) |
| Future implementations | Removed: these pages describe what exists |

Old addresses redirect to the new pages. The Greek version is no longer available.

### Changes in pipelines

- Several sources belong in one pipeline, with [`sources`, `combine` and `match`](./etl/multi-source), in place of `store` and `union_with`, which still work.
- Public statistics (Eurostat, ISTAT, OECD, World Bank, FRED, Bank of Italy) and Overpass are stages of the [enrichment plugin](./etl/stages#enrichment-plugin). The older names ending in `API`, such as `eurostatAPI`, are no longer in the engine.
- `propertyCluster` was replaced by `propertyClusterML`.
