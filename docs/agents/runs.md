---
title: Running agents
description: "Start an agent run with inputs and a budget, follow its status and transcript, and read the result."
---

# Running agents

## Start

```bash
curl -s https://api.webrobot.eu/api/webrobot/api/agentic/start \
  -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" \
  -d '{
    "profileId": 42,
    "inputs": { "dataset_id": 1234, "goal": "The ten largest price drops, with one line of comment each" },
    "maxBudgetUsd": 0.5,
    "maxTurns": 10
  }'
```

`inputs` fills the placeholders of the profile's `goal_template`. `maxBudgetUsd` and `maxTurns` limit this run. Add `projectId` to file the run under a project.

The answer has the execution id. The run goes on by itself.

## Follow

| Need | API (under `/webrobot/api`) |
|---|---|
| Status and result | `GET /agentic/{eid}` |
| Transcript: text, tool calls, results | `GET /agentic/{eid}/logs?tail=200` |
| Recent runs | `GET /agentic/executions?limit=20` |
| Stop | `DELETE /agentic/{eid}` |

The status goes from `PENDING` to `RUNNING`, then to `COMPLETED`, `FAILED` or `CANCELLED`. Ask every 5 to 10 seconds. The first run can take a few minutes to start. Stopping a run does not cancel the cost of the work already done.

## Read the result

`result` is a JSON string with one entry per node of the orchestration:

```json
{ "analyst": { "analyst": "## Price drops this week\n…" } }
```

The outer key is the node, the inner one the crew. In a team, read the last node.

## Problems

| Symptom | Cause |
|---|---|
| 402 | No credits left, or the plan does not include this kind of run. |
| `SPEC_REFUSED` | The profile lists a tool server or an option that is not allowed. The answer says which. |
| "Profile is disabled" | Enable it in Agent Studio or with an update. |
| A node receives `{researcher}` as plain text | The name in its `goal_template` is not the id of a parent node. |
| "Tool not allowed" | Add the tool to `allow`. |
