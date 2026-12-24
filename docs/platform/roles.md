---
title: Organizations and roles
description: "Invite people, choose admin, developer or viewer, and decide which projects each one sees."
---

# Organizations and roles

Everything belongs to an organization: people, data, keys, credits. Two organizations cannot see each other's data, except for what is published on the [Marketplace](./marketplace).

## Roles

| | Admin | Developer | Viewer |
|---|---|---|---|
| Sees | Everything in the organization | The projects assigned to them, with their datasets | The projects of the customer they are linked to, with their datasets and shared reports |
| Pipelines, jobs, datasets | Create, run, delete | Create and run | Read |
| Agents and apps | Create, run, schedule, delete | Create, run, publish updates | Read |
| Credentials, API keys, users | Manage | | |
| Plan and credits | Manage | | |

The rules are checked by the server at every request, for the console, the API and MCP alike. An API key has the role of its owner; [`GET /auth/me`](../reference/api-basics#check-a-key) shows it.

## Add people

An admin invites by email in **Organization › Users & Access › User Invites** and chooses the role. Pending invitations can be sent again or withdrawn.

Nothing is assigned by default: a developer without projects sees an empty workspace. Assign projects in **User Management**, or in the project's page under **Assigned to**.

## Serve your own customers

Use viewers to give a customer access to their results:

1. Add the customer in **Organization › Users & Access › Customers**.
2. Link the viewer to that customer.
3. Choose the customer in the page of each project.

The viewer then sees those projects, their datasets and the reports you share, and can change nothing.

People who use an **app** you published are not users of your organization: they sign in to the app, with the [roles the app defines](../app-builder/auth).

## Two-factor authentication

Two-factor authentication with an authenticator app is required for admins and available to everyone, in **Account › Profile**.
