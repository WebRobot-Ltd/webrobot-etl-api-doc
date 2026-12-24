---
title: Claude plugin
description: "Install the WebRobot plugin for Claude Code and build pipelines, agents and apps by describing them."
---

# Claude plugin

The WebRobot plugin for Claude Code connects the [MCP server](./mcp) and adds skills that teach Claude how the platform works.

## Install

In Claude Code:

```text
/plugin marketplace add WebRobot-Ltd/claude-code-webrobot-skills
/plugin install webrobot@webrobot
```

Claude Code asks for the **WebRobot API key**: paste `key_id:secret` as the console shows it (**Build › Developer › API**). To change it later, open `/plugin`, choose `webrobot` and edit its configuration. `/mcp` shows whether the server is connected.

Then ask: "Which WebRobot organization am I connected to?"

## Skills

| Skill | Helps with |
|---|---|
| `webrobot-overview` | What the platform does and which part to use. |
| `webrobot-setup` | Connecting, and finding the right tool. |
| `webrobot-pipeline` | Building, checking and running [pipelines](../etl/pipelines). |
| `webrobot-python-extension` | Writing and checking [Python extensions](../etl/python-extensions). |
| `webrobot-datasets` | Uploads and [SQL](../etl/datasets). |
| `webrobot-agents` | [Agent profiles](../agents/profiles), runs and schedules. |
| `webrobot-fine-tuning` | [Training](../models/fine-tuning) and serving models. |
| `webrobot-app-builder` | [Apps](../app-builder/): manifest, preview, publishing. |
| `webrobot-app-hosting` | [Hosted systems](../platform/app-hosting). |

## Try it

> Build a pipeline that reads the titles and prices of the first five pages of books.toscrape.com, run it, and show me the ten most expensive books.

Claude writes the YAML, checks it, asks before running, and queries the result.

## Limits

- Pipelines read public pages over plain HTTP. Sources that need a browser are set up in the console.
- Keys, users, billing and credentials are managed in the console, not by the plugin.

## If something fails

| Symptom | Fix |
|---|---|
| 401 on every call | The key is missing, revoked or not in the form `key_id:secret`. |
| 403 | The role of the key does not allow it. |
| 402 | No credits, or a plan limit. |
