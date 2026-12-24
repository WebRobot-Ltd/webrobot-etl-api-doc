---
title: Marketplace
description: "Use agent profiles, pipelines and plugins made by others, or publish your own."
---

# Marketplace

The Marketplace holds agent profiles, pipelines and plugin bundles made by WebRobot and by other organizations. You find it in the console, and the public part can be browsed [without an account](https://www.webrobot.eu/marketplace).

## Use an item

**Agent profiles and pipelines** are cloned into your organization. A clone runs on your credits or your cloud, with your credentials; if the profile has variables you fill them in while cloning. Some clones are locked: you can run them but not change their instructions.

**Plugins** are installed for your organization and add [stages](../etl/plugins) to the pipeline engine.

Read what an item does and which tools or credentials it needs before running it, as you would with any third-party software.

## Publish an agent

1. Test the [profile](../agents/profiles) in your organization and move everything personal into `variables`.
2. Create the listing: title, description, category. It starts as `draft`.
3. Send it for approval (`pending_approval`). WebRobot reviews it.
4. Once `approved` it is visible to others. A listing can later be `deprecated`.

Never leave keys, customer names or private addresses in a profile you publish.

## Prices

An item can be free or paid. Plugins can charge per call, per thousand records, per minute of use or per month. What the run itself consumes is separate, as described in [Plans and prices](./plans).
