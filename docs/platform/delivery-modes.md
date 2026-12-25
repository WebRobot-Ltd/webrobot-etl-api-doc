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
| Storage for results | Ours, paid in credits for the space used | **Your** object storage, or ours paid in credits |
| Mark-up on usage | 30% on our cost | None on your machines |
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
3. On the same page, under **Where the results are stored**, choose the key and write the bucket name. We write, read and delete a small test file before saving.

From then on every run saves its results there, and you can query them as usual. Files you upload yourself are kept on our storage.

A single pipeline can use another bucket of yours by naming it in its output:

```yaml
output:
  path: s3a://my-bucket/results
  storage_type: HETZNER_OBJ
  cloud_credential_id: 123
```

If you do not choose a bucket, results are kept on our storage and the space is [paid in credits](./plans), measured once a day. The other S3-compatible services in the list work the same way.

### Size of the machines

The machines of pipelines and agents come in three sizes, with BYOC and on our cloud alike:

| Size | Cores | Memory | Price per hour, about |
|---|---|---|---|
| `small` | 4 | 8 GB | €0.06 |
| `standard` (default) | 8 | 16 GB | €0.11 |
| `large` | 12 | 24 GB | €0.16 |

- **For the organization**: an admin chooses the default in the console, or with `PUT /webrobot/api/organizations/{id}/byoc-soft` and `{"vm_size": "small"}`.
- **For one run**: choose it in the run window, or send `"vmSize": "large"` in the body of `execute` or of the agent start.

A pipeline started by an agent uses the size of that agent's run unless it names its own. `GET /webrobot/api/credits/vm-sizes` returns the sizes with current prices, in euro and in credits.

`small` suits light runs. If a run stops for lack of memory, use `standard`. If another run of yours is using smaller machines, a run that asks for bigger ones is refused with code 409: wait for the first one to finish.

### Machines that stay on

The machines of pipelines and agents are deleted when the work ends. These stay on until you remove them, and your provider bills them the whole time:

| | Which machines | How to turn them off |
|---|---|---|
| Dedicated chat (**AI Agent setup**) | One, or more if you choose | **Destroy** on the same page |
| Systems published with App Hosting | The ones you draw in the system | **Delete cluster** in the **Publish** tab |

For the chat we take the cheapest suitable machine on sale at that moment; the page shows its type and price before you start it. The chat of apps made with App Builder uses a machine only during the service hours.

### Private images in App Hosting

Public images need nothing. For private ones we recommend **GitHub Packages**:

1. Push the image to `ghcr.io/your-user/your-app:1.0`.
2. On GitHub create a *personal access token (classic)* with only the `read:packages` permission. *Fine-grained* tokens do not work with GitHub Packages.
3. In **App Hosting › Publish** press **GitHub Packages**, enter user and token and press **Test login**.

Docker Hub, GitLab or another registry can be connected too. User and token are saved only as a secret in your own cluster, never in the manifest. When a token expires, publish again with the new one.

## Dedicated clusters

**Managed Kubernetes** gives your organization its own cluster on a managed Kubernetes service, with at least three nodes, on our cloud or on yours.

**BYOC Hard** installs a complete cluster, control plane included, on servers you provide. It is meant for companies and institutions with strict requirements and is available on request.

Dedicated clusters are activated after a talk about requirements: [contact us](https://www.webrobot.eu/contact). Once active, the cluster appears in **Infrastructure › My Dedicated Cluster**.

## Which one

- **SaaS** to start, and for irregular work: nothing to set up, you pay for what you use.
- **BYOC** when you already have a cloud account, run a lot, or want the processing in your own perimeter.
- **A dedicated cluster** when isolation is a requirement or the load is constant.
