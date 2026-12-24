---
title: Credentials
description: "Store provider keys for models, clouds, data services and notifications, and choose who pays for AI usage."
---

# Credentials

Credentials are the keys of other services that your runs need. An admin adds them in **Infrastructure › Cloud & Clusters › Cloud Credentials**, checks them with **Test**, and pipelines, agents and apps use them by reference.

They are stored encrypted and belong to your organization. Do not put keys in pipelines, prompts or app manifests: people who can read those can read the key.

## What you can store

| Group | Used for |
|---|---|
| Cloud infrastructure | Machines for [BYOC](./delivery-modes#set-up-byoc) runs and hosted systems. |
| AI providers | Agents, language-model stages, the gateway, GPUs. |
| Data platforms | Knowledge indexes, databases and warehouses. |
| Search and social | Official APIs of search engines and social networks. |
| Financial data | Market data services. |
| Notifications | The Telegram bot or webhook for [human approval](../agents/approval). |

## Models

There are two ways to pay for AI usage:

- **Your own key.** Add the credential of the AI provider. The provider bills you directly.
- **Our key, in credits.** On SaaS plans, without a key of your own, usage is taken from your credits at the [list price plus 30%](./plans#ai-models).

If neither is available, the run is refused and the message says that there is no AI provider.

## API

`/webrobot/api/cloud-credentials` lists, creates, updates, deletes and tests credentials. Everything except reading needs the admin role. See the [API reference](../reference/api).

## Good practice

- Create a key for WebRobot alone, with the least permissions that work.
- Set a spending limit at the provider when it offers one.
- When a person with access to a key leaves, replace the key at the provider and update the credential.
