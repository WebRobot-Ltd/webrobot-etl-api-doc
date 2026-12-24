---
title: SaaS and BYOC
description: "Where the work runs and who pays for the machines: WebRobot's cloud, your cloud account, or a dedicated cluster."
---

# SaaS and BYOC

The console, the API and the features are the same in every mode. What changes is where the machines run and who pays for them.

| | SaaS | BYOC (bring your own cloud) |
|---|---|---|
| Machines for runs | Ours, created for the run and then removed | Created in **your** cloud account, then removed |
| You pay WebRobot | The plan, plus usage in credits | The plan |
| You pay the provider | Nothing | Machines, directly, at its price |
| Storage for results | Ours, paid in credits for the space used | **Your** object storage |
| Mark-up on usage | 30% on our cost | None |
| Where the processing happens | Our cloud, in the European Union | The account and region you choose |
| Plans | Starter, Growth, Pro, Managed Kubernetes | Growth, Pro, Managed Kubernetes |

## Set up BYOC

1. Create an API token in your cloud provider's console. Hetzner Cloud is supported for run machines; for others, [ask us](https://www.webrobot.eu/contact).
2. An admin saves it in **Infrastructure › Cloud Credentials** and checks it with **Test**.
3. Choose that credential, the number of machines and how long they live as the preference for runs.

From then on `execute` needs nothing special: the machines are created, do the work and are removed. Allow a few minutes at the start of each run. Your provider's invoice shows them.

The number of machines at a time depends on the [plan](./plans).

### Storage for results

With BYOC the results can stay in your own account. We recommend **Hetzner Object Storage**: same account and project as the machines, one invoice. The API token for machines does not open it: it needs S3 keys, created in the same project under **Security › S3 Credentials**.

1. Create a private bucket and a pair of S3 keys ([step by step](https://www.webrobot.eu/byoc/hetzner-token#storage)).
2. Save them in **Infrastructure › Cloud Credentials** as **Hetzner Object Storage**, with the address of the location as endpoint.
3. Name them in the pipeline output:

```yaml
output:
  path: s3a://my-bucket/results
  storage_type: HETZNER_OBJ
  cloud_credential_id: 123
```

Without this, results are kept on our storage. The other S3-compatible services in the list work the same way.

## Dedicated clusters

**Managed Kubernetes** gives your organization its own cluster on a managed Kubernetes service, with at least three nodes, on our cloud or on yours.

**BYOC Hard** installs a complete cluster, control plane included, on servers you provide. It is meant for companies and institutions with strict requirements and is available on request.

Dedicated clusters are activated after a talk about requirements: [contact us](https://www.webrobot.eu/contact). Once active, the cluster appears in **Infrastructure › My Dedicated Cluster**.

## Which one

- **SaaS** to start, and for irregular work: nothing to set up, you pay for what you use.
- **BYOC** when you already have a cloud account, run a lot, or want the processing in your own perimeter.
- **A dedicated cluster** when isolation is a requirement or the load is constant.
