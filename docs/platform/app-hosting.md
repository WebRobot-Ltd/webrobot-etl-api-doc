---
title: App Hosting
description: "Run your own applications, databases and workers on a cluster in your cloud account, described by one manifest."
---

# App Hosting

App Hosting runs ordinary applications, such as WordPress, Laravel, Next.js or a Node API with its database, on a cluster in **your** cloud account. You describe the system in one manifest; WebRobot creates the cluster, deploys the parts and manages certificates.

It is a preview, enabled for each organization [on request](https://www.webrobot.eu/contact). For AI apps built around agents use the [App Builder](../app-builder/), which needs no servers of your own.

## The manifest

```yaml
apiVersion: webrobot.eu/v1alpha1
kind: SystemArchitecture
metadata: { name: shop }
spec:
  components:
    - name: web
      kind: service
      image: ghcr.io/acme/shop:1.0
      port: 3000
      expose: { domain: shop.example.com }
      env: { DATABASE_URL: "postgres://postgres:$(DB_PASSWORD)@db:5432/app" }
    - name: db
      kind: postgres
      storage: { sizeGb: 20 }
      env: { POSTGRES_DB: app }
  connections:
    - { from: web, to: db }
```

The `hosting` block, with the size of the cluster, is filled in by the console.

| `kind` | For |
|---|---|
| `service` | A process that answers on a port. |
| `worker` | A process without a port. |
| `job`, `cron` | A task run once, or on a schedule. |
| `postgres`, `mysql`, `redis` | Databases, with images chosen by the platform. |

Only components joined by a `connection` can reach each other. The first one receives the address, the port and, for databases, the password of the second, as `DB_HOST`, `DB_PORT` and `DB_PASSWORD` for a component named `db`.

Secrets appear in the manifest only by name (`secrets: [APP_KEY]`): you type the values in the console.

## Publish

1. In **Build › Studio › App Hosting** choose the cloud credential and describe the system, from a preset or from scratch.
2. Validate. The page lists errors, warnings and the values you have to enter.
3. Create the cluster and publish.
4. Point your domain to the addresses shown by **Check domains**. The certificate is issued when the domain resolves.

## Costs

The [plan](./plans) covers the service. Your provider bills you for servers, disks and addresses.

## Limits today

- No backups of the databases: arrange your own.
- Application logs are not in the console.
- PostgreSQL and Redis run as single instances.
- Deleting a cluster leaves its disks in your account, and you go on paying for them until you remove them.
- High availability needs at least three nodes.
