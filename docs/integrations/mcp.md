---
title: MCP server
description: "Connect an MCP client to WebRobot: addresses, authentication, tools and limits."
---

# MCP server

The platform's operations are available as tools through the [Model Context Protocol](https://modelcontextprotocol.io). An assistant can build a pipeline, run it, query the data and start an agent, with the permissions of your API key.

## Servers

| Address | For |
|---|---|
| `https://mcp-data.webrobot.eu/mcp` | Everyone with an API key. Used by the [Claude plugin](./claude-plugin). |
| `https://mcp-pro.webrobot.eu/mcp` | Organizations enabled for the complete set of tools. |

Both use streamable HTTP and the header `X-API-Key: key_id:secret`.

```json
{
  "mcpServers": {
    "webrobot": {
      "type": "http",
      "url": "https://mcp-data.webrobot.eu/mcp",
      "headers": { "X-API-Key": "key_id:secret" }
    }
  }
}
```

Check the connection by calling `getCurrentUser`: it returns your user, organization and role.

## Which one to use

Start with `mcp-data`. It covers projects, jobs, pipelines, datasets and SQL, agents, fine-tuning, the gateway, apps and App Hosting. Two limits apply:

- pipelines read public pages over plain HTTP, without browser stages;
- agent profiles may list only WebRobot's own tool servers.

`mcp-pro` has the full tool set, without these limits. If your organization is not enabled you get an authorization error: [ask us](https://www.webrobot.eu/contact).

## Permissions

The tools do what the key can do, and nothing more: a viewer's key reads, a developer's key builds and runs. Every tool is confined to the organization of the key. For an assistant, create a separate key, with an expiry date.

Some tools use your credits or your cloud: running jobs and agents, training and serving models. Keep your client's confirmation on for those.

## MCP inside WebRobot

- An [agent profile](../agents/profiles#data-and-tools) lists the MCP servers its agents may use.
- An [app](../app-builder/agents) can add external MCP servers to its agents.
