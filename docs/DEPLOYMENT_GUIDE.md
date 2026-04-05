# Render Deployment Guide

Follow these steps to deploy the Finance Dashboard Backend to [Render.com](https://render.com/).

## Overview

Render simplifies deployment by providing both a **Web Service** (for the Node.js API) and a **PostgreSQL Database**.

## Step 1: Set up PostgreSQL Database

1.  In the Render dashboard, click **New +** and select **PostgreSQL**.
2.  Provide a name (e.g., `finance-db`).
3.  Choose the **Free** or **Starter** tier.
4.  Copy the **Internal Database URL** (e.g., `postgres://user:password@hostname:port/dbname`).
5.  Set `PRISMA_DATABASE_URL` in your environment variables to this value.

## Step 2: Set up Web Service

1.  Click **New +** and select **Web Service**.
2.  Connect your GitHub/GitLab repository.
3.  Set the following configuration:
    -   **Runtime**: Node.js
    -   **Build Command**: `npm install && npx prisma generate && npm run build`
    -   **Start Command**: `npm run start`
    -   **Instance Type**: Free or Starter
    -   **Health Check Path**: `/api/health`

## Step 3: Configure Environment Variables

In the **Environment** tab, add the following:

| Key | Value |
|---|---|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | (Use the **External Database URL** for local testing, or **Internal** for the service) |
| `JWT_SECRET` | (A long, secure random string) |
| `PORT` | `10000` (Render default) |

## Step 4: Run Migrations on Deploy

To ensure the database is always in sync, update the **Start Command** or use a **Blueprint** (see `render.yaml`).

Alternatively, manually trigger the deployment migration once:
```bash
npx prisma migrate deploy
```

---

### Render Blueprint (One-Click Deploy)

We have provided a `render.yaml` file in the root directory.

1.  Go to **Blueprints** in Render.
2.  Connect your repository.
3.  Render will automatically provision:
    -   A PostgreSQL database.
    -   A Node.js Web Service.
    -   All necessary environment variables.
