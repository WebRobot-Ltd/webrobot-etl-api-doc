---
title: Security
description: "How access, isolation, secrets and packages are protected, what is not in place, and how to report a problem."
---

# Security

This page is a summary for people who build on the platform. The complete and dated description is on the [security page](https://www.webrobot.eu/trust/security) of the website.

## Access

- Passwords are stored as hashes. Sessions use a signed token in a cookie that scripts cannot read.
- Two-factor authentication is required for admins.
- Every request is checked for role and organization on the server. Data of another organization is answered as if it did not exist.
- API keys belong to one organization, can have an expiry date and can be revoked. The secret is shown once.

## Isolation

- Machines for runs are created for the run and removed at the end.
- With [BYOC or a dedicated cluster](./delivery-modes) the processing stays in the perimeter you choose.
- Traffic between nodes travels on an encrypted network.

## Data and secrets

- The core infrastructure is in the European Union. Optional features such as language models, fine-tuning and document indexing can involve providers outside it: the website lists the [sub-processors](https://www.webrobot.eu/trust/sub-processors).
- Credentials are stored encrypted.
- Python extensions run without access to files, network or credentials.

## Packages

Plugin packages published on the Marketplace are scanned for malware and known vulnerabilities before approval. A package that could not be scanned cannot be approved.

## Agents

- Agents can call only the tools you allow, and the platform enforces the list.
- Set a budget and a maximum number of turns for every run.
- Text that an agent reads from pages, documents or messages can contain instructions written by someone else. Keep tools that send, publish or delete out of agents that read such text, or put a [person](../agents/approval) in between.

## What is not in place

There is no ISO 27001 or SOC 2 certification and no enterprise single sign-on. If one of these is a requirement, tell us before you start.

## Report a vulnerability

Write to [security@webrobot.eu](mailto:security@webrobot.eu).
