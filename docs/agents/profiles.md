---
title: Agent profiles
description: "Define an AI agent or a team: model, instructions, inputs, tools, limits and orchestration."
---

# Agent profiles

An agent profile is the definition of an agent, or of a team of agents. It is stored in your organization, versioned at every change, and can be run any number of times.

In the console: **Build › Studio › Agent Studio**, where you can describe the agent and review the proposal, or edit the profile by hand.

## A complete profile

```yaml
profile: price-analyst
display_name: Price analyst
crews:
  - id: analyst
    engine: agent_sdk
    model: claude-sonnet-5-5
    system_prompt: >-
      You analyse a price dataset with SQL. Use only figures you queried.
      Answer in Markdown.
    goal_template: "Dataset {dataset_id}. {goal}"
    mcp_servers:
      - name: webrobot
        type: http
        url: https://mcp-data.webrobot.eu/mcp
        allow: [getDatasetFields, executeQuery]
    max_turns: 10
    max_budget_usd: 0.5
orchestration:
  type: dag
  entry: analyst
  nodes: [{ id: analyst, crew: analyst }]
  edges: []
```

| Field | Meaning |
|---|---|
| `id` | The name of the crew, used by the orchestration. |
| `engine` | `agent_sdk`, `crewai` or `autogen`. |
| `model` | The model id. With `crewai` it goes in `llm_default`, for example `anthropic/claude-sonnet-5-5`. |
| `system_prompt` | Who the agent is and the rules it follows. |
| `goal_template` | The task. Words in braces are filled with the inputs of the run. Default: `{goal}`. |
| `mcp_servers` | The tools, as MCP servers. `allow` lists the tools the agent may call, or `all`. |
| `disallowed_tools` | Tools that are always blocked. |
| `max_turns`, `max_budget_usd` | Limits of one run. |
| `variables` | Settings with a label and a default, used in the prompt as `{{NAME}}`. |

Which models you can use depends on the provider: your organization's own key, or the platform's in credits. See [Credentials](../platform/credentials#models).

## Data and tools

Agents read data through tools, not from the prompt. Pass the id of a dataset as an input and allow the tools that query it, as in the example. For documents, see [Knowledge](./knowledge).

Runs are unattended, so the `allow` list is enforced by the platform: a tool outside it is blocked whatever the model tries. Give each agent the few tools it needs.

Register other MCP servers in the console or with `/webrobot/api/agentic/mcp-servers`. Their keys are stored as credentials, not in the profile.

## Teams

With several crews, `orchestration` says how they work together.

**`dag`** passes work along edges. The entry node receives the inputs of the run. Every other node receives the output of its parents, so its `goal_template` must name them:

```yaml
crews:
  - { id: researcher, engine: agent_sdk, model: claude-sonnet-5-5, system_prompt: "Collect the facts.", goal_template: "{goal}" }
  - { id: writer, engine: agent_sdk, model: claude-sonnet-5-5, system_prompt: "Write one page.", goal_template: "Facts: {researcher}" }
orchestration:
  type: dag
  entry: researcher
  nodes: [{ id: researcher, crew: researcher }, { id: writer, crew: writer }]
  edges: [{ from: researcher, to: writer }]
```

**`swarm`** starts several agents in parallel on a shared list of tasks:

```yaml
orchestration:
  type: swarm
  agents: [{ crew: researcher, replicas: 3 }]
  max_seconds: 900
```

Teams are part of the Pro plan; single agents are available in every plan.

## Create one with the API

`POST /webrobot/api/agentic/profiles` takes `name`, `description` and `specYaml` (the text above), or `spec` as JSON. In a [manifest](../guide/concepts#the-manifest) the kind is `AgenticProfile`. Each update keeps the earlier version: `GET /webrobot/api/agentic/profiles/{id}/versions`.

## Next

[Run it](./runs), [schedule it](./automation), or put it in an [app](../app-builder/).
