---
title: Plugins
description: "Add stages to the pipeline engine: which plugins exist, how they are enabled and how to choose between a plugin and a Python extension."
---

# Plugins

A plugin adds stages to the pipeline engine. Once it is enabled for your organization, its stages are used like the built-in ones.

## See what you have

- In the console, the Stage catalogue of the Pipeline Designer.
- With the API: `GET /webrobot/api/catalog/stages`, filtered by `plugin_id` or `stage_name`. Each entry has the arguments in positional order and a description.

The [stage reference](./stages) covers the built-in stages and those of the enrichment plugin, which adds public statistics, geography, weather and company data to your rows.

## Extension or plugin

| | [Python extension](./python-extensions) | Plugin |
|---|---|---|
| Written in | Python, inside the pipeline | Scala, against the engine's stage interface, packaged as a JAR |
| Sees | One row, or the table | Network, storage and your credentials |
| Shared with | One pipeline | Many pipelines and organizations |
| Changed by | Editing the YAML | Publishing a new version |

Start with an extension. Move to a plugin when several pipelines need the same logic, or when it must call an external system.

An intermediate case needs no code: [`httpSource`](./stages#httpsource) reads most JSON APIs from a description in the YAML.

## Install or publish one

Plugins are distributed as bundles through the [Marketplace](../platform/marketplace). Every package is scanned before approval. To publish a plugin, or to have one built for your data, [contact us](https://www.webrobot.eu/contact).
