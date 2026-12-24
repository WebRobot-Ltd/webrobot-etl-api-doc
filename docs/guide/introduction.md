---
title: What WebRobot is
description: "The parts of the WebRobot platform and how they fit together: data pipelines, datasets, models, agents and apps."
---

# What WebRobot is

WebRobot is infrastructure for an AI lab: the parts you need to go from raw data to a working AI product, under one account, one permission model and one API.

| Part | What it does |
|---|---|
| [Data pipelines](../etl/pipelines) | Read web pages, documents, databases, files and APIs; extract and clean the fields; write a dataset. They run on Apache Spark. |
| [Datasets](../etl/datasets) | Files you upload and the output of every run. You query them with SQL. |
| [Models](../models/fine-tuning) | Fine-tune open-weight models on your datasets and serve them behind an OpenAI-compatible [gateway](../models/gateway). |
| [Agents](../agents/profiles) | Single agents or teams that work on your data with the tools you allow, on demand, on a schedule or on an event. |
| [Apps](../app-builder/) | Web apps built around agents, described by one manifest and published on their own address. |

A typical project uses them in that order: a pipeline collects listings every night, an agent reads the new rows and writes a report, and an app shows the report to your customers. You can also use one part alone.

## Ways to work with it

- **Console** at [www.webrobot.eu](https://www.webrobot.eu): visual designers for pipelines, agents and apps, plus data, users and billing.
- **REST API** at `https://api.webrobot.eu/api`: see [API basics](../reference/api-basics) and the [reference](../reference/api).
- **MCP server** and [Claude plugin](../integrations/claude-plugin): build and run from an AI assistant.
- **Command line**: the [WebRobot CLI](https://github.com/WebRobot-Ltd/WebRobot-CLI).

## Where it runs

By default everything runs on our cloud (SaaS) and you pay for what you use. With BYOC the machines that do the work are created in your own cloud account and you pay the provider directly. The product is the same: see [SaaS and BYOC](../platform/delivery-modes).

## Next

[Run your first pipeline](./quickstart), or read the [core concepts](./concepts) first.
