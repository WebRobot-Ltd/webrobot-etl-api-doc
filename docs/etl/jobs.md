---
title: Projects, jobs and schedules
description: "Create a job, run it, follow its status and logs, schedule it and read what it consumed."
---

# Projects, jobs and schedules

A **project** groups jobs and the people who work on them. A **job** is a [pipeline](./pipelines) plus, if it needs one, an input dataset.

```yaml
kind: Job
metadata:
  name: nightly-prices
  project: ref:price-watch
spec:
  agent: ref:price-pipeline
  input:
    dataset: ref:shop-urls
```

In the console: **Build › Workspace › Projects**, then the project's jobs.

## Run and follow

| Step | API (under `/webrobot/api`) |
|---|---|
| Run | `POST /projects/id/{projectId}/jobs/{jobId}/execute` |
| Wait | `GET …/executions/{executionId}/wait?timeoutSec=45` |
| Status now | `GET …/executions/{executionId}/status` |
| Logs | `GET …/executions/{executionId}/logs?podType=driver&tail=200` |
| Past runs | `GET …/jobs/{jobId}/tasks` |
| Last good output | `GET …/jobs/{jobId}/latest-output` |
| Stop | `POST …/jobs/{jobId}/stop`, or `DELETE …/executions/{executionId}` for one run |

`wait` answers as soon as the run ends and after 45 seconds at most. Call it again until `terminal` is `true`. On success it returns the `taskId` and the output dataset; on failure, the end of the log.

Allow a few minutes at the start: when the run uses its own machines, they are created first and removed at the end.

## Schedules

A schedule belongs to the project.

```bash
curl -X PUT https://api.webrobot.eu/api/webrobot/api/projects/id/$PROJECT/schedule \
  -H "X-API-Key: $WEBROBOT_KEY" -H "Content-Type: application/json" \
  -d '{"cronSchedule": "0 6 * * *", "timezone": "Europe/Rome", "jobId": 123, "enabled": true}'
```

`cronSchedule` has five fields: minute, hour, day of the month, month, day of the week. Set `enabled` to `false` to pause. Every run consumes credits on SaaS plans. To collect only what is new, see [repeated runs](./pipelines#repeated-runs).

To start a job from another system, use a [webhook trigger](../agents/automation#webhook-triggers).

## Metrics

Duration, resources and rows are available for a run (`…/tasks/{taskId}/metrics`), a job (`…/jobs/{jobId}/metrics`) and a project (`/projects/id/{projectId}/metrics`), with `startTime` and `endTime` to choose the period for the last two.

## When a run fails

| Symptom | Where to look |
|---|---|
| 402 on `execute` | The credit balance or the plan limit: see [Plans and prices](../platform/plans). |
| `UNRESOLVED_COLUMN` | A stage asks for a column that does not exist. Check the `as` names and prefixes. |
| Zero rows | Open the page without JavaScript. If the content is missing, use a [browser stage](./crawling#http-or-browser). |
| Rows with empty fields | The segment selector works, the field selectors do not. |
