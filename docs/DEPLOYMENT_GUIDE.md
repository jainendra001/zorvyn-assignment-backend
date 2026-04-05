# Render Deployment Guide

Follow these steps to deploy the Finance Dashboard Backend to [Render.com](https://render.com/).

## Overview

Render provides a seamless platform for Node.js APIs with integrated **PostgreSQL** support. This guide covers how to set it up using the **Blueprint** feature for one-click deployment.

## Option 1: One-Click Deploy (Blueprint)

We have provided a `render.yaml` file that automates the entire infrastructure setup.

1.  **Dashboard**: Go to **Blueprints** on Render and click **New + Blueprint Instance**.
2.  **Repo**: Connect your GitHub/GitLab repository.
3.  **Deploy**: Render will automatically detect:
    *   **PostgreSQL**: A new `finance-db` instance.
    *   **Web Service**: A Node.js service named `finance-dashboard-backend`.
    *   **Start Command**: `npx prisma migrate deploy && npm run start`
    *   **Environment Variables**: `DATABASE_URL` and `PRISMA_DATABASE_URL` are automatically linked to the database.
4.  **Action Required**: You will need to manually provide:
    *   `GOOGLE_CLIENT_ID` (Placeholder: empty)
    *   `GOOGLE_CLIENT_SECRET` (Placeholder: empty)
    *   `GOOGLE_REDIRECT_URI` (Defaults to `https://your-render-app-url.onrender.com/api/v1/auth/oauth2/google/callback`)

## Option 2: Manual Setup

### 1. Set up PostgreSQL Database

1.  Click **New +** select **PostgreSQL**.
2.  Copy the **Internal Database URL** for your Web Service to use.
3.  Ensure you have both `DATABASE_URL` and `PRISMA_DATABASE_URL` set to this value.

### 2. Set up Web Service

1.  Click **New +** select **Web Service**.
2.  **Build Command**: `npm install && npx prisma generate && npm run build`
3.  **Start Command**: `npx prisma migrate deploy && npm run start`
4.  **Health Check**: `/api/v1/health` (Returns 200 OK)

### 3. Environment Variables

| Variable | Description |
|---|---|
| `NODE_ENV` | Set to `production` |
| `DATABASE_URL` | PostgreSQL connection string (Internal) |
| `PRISMA_DATABASE_URL` | Same as `DATABASE_URL` |
| `JWT_SECRET` | A secure string (at least 32 characters) |
| `PORT` | `10000` (Render's default) |
| `GOOGLE_CLIENT_ID` | Your Google OAuth Client ID |
| `GOOGLE_CLIENT_SECRET` | Your Google OAuth Client Secret |
| `GOOGLE_REDIRECT_URI` | Your production callback URL |

## Verification

Once deployed, verify the health at:
`https://your-service-name.onrender.com/api/v1/health`

Use the **Postman Collection** provided to test authentication and CRUD operations using the new production URL.
