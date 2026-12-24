---
title: API basics
description: "Base address, authentication, errors and conventions of the WebRobot REST API."
---

# API basics

| | |
|---|---|
| Base address | `https://api.webrobot.eu/api` |
| Paths | Start with `/webrobot/api/` |
| Format | JSON in and out, unless stated |
| Specification | [OpenAPI file](https://docs.webrobot.eu/openapi.json), shown in the [API reference](./api) |

## Authentication

An admin creates a key in the console (**Build › Developer › API**). Send the id and the secret, joined by a colon, in one header:

```http
GET /api/webrobot/api/auth/me HTTP/1.1
Host: api.webrobot.eu
X-API-Key: key_id:secret
```

The secret is shown once. A key belongs to one organization and has a role; everything it does stays inside that organization. Do not use a key in a browser or in a mobile app: call the API from your server.

Two operations have their own token: the [LLM gateway](../models/gateway#get-a-token) and [webhook triggers](../agents/automation#webhook-triggers).

### Check a key

`GET /webrobot/api/auth/me` returns user, organization and role.

## Errors

| Status | Meaning |
|---|---|
| 400 | The request is not valid. The body says why. |
| 401 | The key is missing or wrong. The usual cause is a value that is not `key_id:secret`. |
| 402 | No credits left, or a limit of the plan. |
| 403 | The role is not sufficient. |
| 404 | It does not exist, or it belongs to another organization. |
| 409 | It conflicts with something that exists, for example a profile still linked to a pipeline. |

Error bodies are JSON with a message in `error` or `message`.

## Conventions

- **Long operations** return an id at once. Jobs have a [`wait`](../etl/jobs#run-and-follow) call that answers within 45 seconds; for agents and training, ask for the status every few seconds.
- **Lists** accept `limit`, or `page` and `pageSize`, where the reference shows them.
- **Schedules** use cron with five fields. Those of agents are in UTC, those of projects in the time zone you set.
- **Declarative changes** go through the [manifest](../guide/concepts#the-manifest): applying it twice gives the same result.
- In paths and fields, `agents` means saved pipelines and `agentic` means AI agents.

## What is documented

The reference lists the operations meant for customers. Others may appear in the console's traffic: they are internal and can change without notice.
