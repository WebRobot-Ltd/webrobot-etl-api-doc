---
title: Human approval
description: "Let an agent or a workflow ask a person a question on Telegram, Slack or Discord and wait for the answer."
---

# Human approval

Some steps need a person: sending an email, spending money, publishing. A run can ask a question, wait, and continue with the answer.

## Where the question arrives

An admin connects a channel once, as a [credential](../platform/credentials):

| Channel | Credential |
|---|---|
| Telegram | Your organization's own bot. |
| Slack or Discord | An incoming webhook address. |

Every question also has an answer link. If no channel is connected, the link is the way to answer.

## Ask and wait

```bash
curl -s https://api.webrobot.eu/api/webrobot/api/hitl/ask \
  -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" \
  -d '{"question": "Send the offer to 12 customers?", "context": "Draft: …", "channel": "auto", "timeoutSec": 900}'
```

`channel` is `auto`, `telegram` or `webhook`. `timeoutSec` is how long the question stays open: 300 seconds by default, 1,800 at most. The answer comes back at once with a `request_id`, the `answer_link` and the state of the delivery.

Then wait, in steps of 50 seconds at most, until the status is no longer `pending`:

```bash
curl -s -X POST "https://api.webrobot.eu/api/webrobot/api/hitl/$REQUEST_ID/await?timeoutSec=50" \
  -H "X-API-Key: $WEBROBOT_KEY"
```

## In an agent

Allow the same operations as tools and state the rule in the instructions, for example: "Before sending anything, ask for approval and stop if the answer is not yes". Treat a missing answer as a no.

An instruction is followed by the model, not enforced. When an action must be impossible without approval, do not give the agent the tool that performs it: let your workflow call it after the answer.

## In an app

The App Builder has approvals with a page for the people who decide, a role that may decide and a deadline: see [Agents and automation](../app-builder/agents).
