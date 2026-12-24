---
title: Schedules and triggers
description: "Run agents on a cron schedule, after a pipeline, or from another system with a webhook."
---

# Schedules and triggers

## Schedules

An admin schedules a profile in the console or with the API. The run request is the same as for a [manual run](./runs), sent as a JSON string.

```bash
curl -s https://api.webrobot.eu/api/webrobot/api/agentic/schedule \
  -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" \
  -d '{
    "name": "weekly-price-report",
    "cronExpr": "0 7 * * 1",
    "startRequestJson": "{\"profileId\": 42, \"inputs\": {\"goal\": \"Weekly report\"}, \"maxBudgetUsd\": 0.5}",
    "enabled": true
  }'
```

`cronExpr` has five fields and is in **UTC**. Sending the same `name` again updates the schedule. Use `POST /agentic/schedule/{name}/pause` and `/resume` to stop and restart it, `GET /agentic/schedules` to list them.

Every run consumes credits: set a budget.

[Project schedules](../etl/jobs#schedules) run pipelines and have their own time zone.

## After a pipeline

Link a profile to a saved pipeline and the profile starts when that pipeline is executed:

```bash
curl -s -X PUT https://api.webrobot.eu/api/webrobot/api/agents/$PIPELINE_ID/agentic-profile \
  -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" \
  -d '{"agentic_profile_id": 42}'
```

Send `null` to remove the link.

## Webhook triggers

A trigger lets another system start one profile or one job, with a token that can do nothing else. An admin creates it:

```bash
curl -s https://api.webrobot.eu/api/webrobot/api/agentic/triggers \
  -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" \
  -d '{"label": "new-order", "engine": "agentic", "profileId": 42}'
```

For a pipeline use `"engine": "etl"` with `projectId` and `jobId`. The token is shown **once**. The other system then calls:

```bash
curl -s https://api.webrobot.eu/api/webrobot/api/agentic/trigger \
  -H "Authorization: Bearer $TRIGGER_TOKEN" -H "Content-Type: application/json" \
  -d '{"inputs": {"goal": "Handle order 5512"}}'
```

The trigger decides which profile or job runs, and the call cannot change it. To revoke a token, delete the trigger.

## Inside an app

Apps have their own triggers: a record saved, a purchase, a decision, a date. See [Agents and automation](../app-builder/agents) in the App Builder.
