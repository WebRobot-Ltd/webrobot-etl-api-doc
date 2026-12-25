---
title: Plans and prices
description: "Plans, credits, usage prices for AI, compute, proxy and storage, and how apps price their own credits."
---

# Plans and prices

You pay a monthly plan. On SaaS you also pay for what your runs use, in prepaid credits. With BYOC you pay your cloud provider directly instead. Prices are net of VAT where it applies.

## Plans

| Plan | Price per month | Mode | What it is for |
|---|---|---|---|
| Starter | €9 | SaaS | The whole platform with up to 5 machines at a time. |
| Growth | €99 | SaaS or BYOC | Up to 10 machines at a time, agents that work in the background. |
| Pro | €299 | SaaS or BYOC | Up to 25 machines at a time, teams of agents, Python extensions and plugins. |
| App Hosting | €19 | Your cloud account | [Host your own applications](./app-hosting). |
| App Hosting Plus | €79 | Your cloud account | The same, for larger systems. |
| Managed Kubernetes, SaaS | €199 per node | SaaS | A dedicated cluster on our cloud. The nodes are charged at cost plus 30%. |
| Managed Kubernetes, BYOC | €149 per node | BYOC | A dedicated cluster in your cloud account. You pay the nodes to your provider. |

Starter, Growth and Pro are bought in the console, under **Billing › Pricing**. App Hosting and Managed Kubernetes are activated [on request](https://www.webrobot.eu/contact). BYOC Hard, on your own servers, has no public price.

The platform and its prices are self-service: on every plan, support is given by the AI assistant in the console. If you want someone to work on your case, [book a call](https://rogergiuffre.com/en#book) for a targeted consultancy, priced separately.

## Credits

**1 credit = €0.01.** You buy credits in advance in **Billing**, and each run takes what it used. The rule for SaaS is the same for every kind of usage:

> credits = our provider cost × 1.30 ÷ €0.01, rounded up

When the balance is over, new runs are refused with a 402 until you add credits.

### AI models

List prices of the provider, in US dollars per million tokens, before the 30%. They are converted at 0.92 euro per dollar.

| Model | Input | Output |
|---|---|---|
| Haiku 4.5 | $1 | $5 |
| Haiku 5.5 | $0.10 | $0.50 |
| Haiku 5.5, prompts above 100,000 tokens | $0.50 | $2.50 |
| Sonnet 5.5, Sonnet 5.6 | $2 | $10 |
| Opus 5.5, Opus 5.6 | $4 | $20 |
| Fable 5.2 | $8 | $40 |

With [your own key](./credentials#models) you pay the provider and no credits are taken for tokens.

### Compute, proxy and storage

| Driver | Our cost | How it is measured |
|---|---|---|
| Run inside our cluster | €0.0475 per hour | Duration of the run. |
| Machine | about €0.06, €0.11 or €0.16 per hour, by [size](./delivery-modes#size-of-the-machines) | Every started hour of the machine's life, from its creation to its removal. |
| Residential proxy | $1 per GB | Data transferred. |
| Storage | €0.0065 per GB per month | Space your files occupy, measured once a day. The days add up, and a credit is taken each time a whole one is reached. |

A machine exists a little before the run and a little after it, and the provider bills whole hours: many very short runs cost more than one longer run.

### Example

An agent on Sonnet 5.6 reads 200,000 tokens and writes 10,000:

- input 0.2 × $2 = $0.40, output 0.01 × $10 = $0.10, total $0.50;
- in euro 0.50 × 0.92 = €0.46; with the 30%, €0.598;
- **60 credits**.

## Estimate and control

- `POST /webrobot/api/credits/estimate` gives an estimate before a run.
- `GET /webrobot/api/credits/usage` lists what each run consumed, and **Billing** shows the same.
- Give agents a [budget](../agents/runs#start), and training an [hour limit](../models/fine-tuning).

## Credits inside your apps

Apps made with the App Builder can sell credits to **their** users. Those credits are yours to price. When a run is charged by use, the app takes its cost at list price and adds a mark-up of **35%** by default, which you change with [`billing.metering.markupPct`](../app-builder/billing).

Your users pay your Stripe account. Your organization pays WebRobot for the usage as described above.
