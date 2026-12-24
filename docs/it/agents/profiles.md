---
title: Profili degli agenti
description: "Definire un agente AI o un team: modello, istruzioni, input, strumenti, limiti e orchestrazione."
---

# Profili degli agenti

Un profilo è la definizione di un agente, o di un team di agenti. Sta nella tua organizzazione, conserva una versione a ogni modifica e si può eseguire quante volte vuoi.

Nella console: **Build › Studio › Agent Studio**, dove puoi descrivere l'agente ed esaminare la proposta, oppure modificare il profilo a mano.

## Un profilo completo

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

| Campo | Significato |
|---|---|
| `id` | Il nome della crew, usato dall'orchestrazione. |
| `engine` | `agent_sdk`, `crewai` o `autogen`. |
| `model` | L'id del modello. Con `crewai` va in `llm_default`, per esempio `anthropic/claude-sonnet-5-5`. |
| `system_prompt` | Chi è l'agente e quali regole segue. |
| `goal_template` | Il compito. Le parole fra graffe si riempiono con gli input dell'esecuzione. Default: `{goal}`. |
| `mcp_servers` | Gli strumenti, come server MCP. `allow` elenca quelli che l'agente può chiamare, oppure `all`. |
| `disallowed_tools` | Strumenti sempre bloccati. |
| `max_turns`, `max_budget_usd` | I limiti di un'esecuzione. |
| `variables` | Impostazioni con etichetta e valore predefinito, usate nel prompt come `{{NOME}}`. |

I modelli disponibili dipendono dal fornitore: la chiave della tua organizzazione, o quella della piattaforma in crediti. Vedi [Credenziali](../platform/credentials#modelli).

## Dati e strumenti

Gli agenti leggono i dati con gli strumenti, non dal prompt. Passa l'id di un dataset come input e autorizza gli strumenti che lo interrogano, come nell'esempio. Per i documenti vedi [Conoscenza](./knowledge).

Le esecuzioni non sono presidiate, quindi la lista `allow` la fa rispettare la piattaforma: uno strumento che non c'è resta bloccato qualunque cosa tenti il modello. Dai a ogni agente solo i pochi strumenti che gli servono.

Altri server MCP si registrano nella console o con `/webrobot/api/agentic/mcp-servers`. Le loro chiavi si salvano come credenziali, non nel profilo.

## Team

Con più crew, `orchestration` dice come lavorano insieme.

**`dag`** passa il lavoro lungo gli archi. Il nodo di ingresso riceve gli input dell'esecuzione. Ogni altro nodo riceve l'output dei nodi che lo precedono, quindi il suo `goal_template` deve nominarli:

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

**`swarm`** avvia più agenti in parallelo su una lista di compiti comune:

```yaml
orchestration:
  type: swarm
  agents: [{ crew: researcher, replicas: 3 }]
  max_seconds: 900
```

I team fanno parte del piano Pro; gli agenti singoli sono in tutti i piani.

## Crearne uno con l'API

`POST /webrobot/api/agentic/profiles` riceve `name`, `description` e `specYaml` (il testo qui sopra), oppure `spec` in JSON. In un [manifest](../guide/concepts#il-manifest) il tipo è `AgenticProfile`. Ogni modifica conserva la versione precedente: `GET /webrobot/api/agentic/profiles/{id}/versions`.

## Prossimi passi

[Eseguilo](./runs), [mettilo a orario](./automation), o usalo in un'[app](../app-builder/).
