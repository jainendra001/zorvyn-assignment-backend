# Local Setup Guide

Follow these steps to get the Finance Dashboard Backend running on your local machine.

## Prerequisites

- **Node.js**: v20 or higher.
- **npm**: v9 or higher.
- **Docker & Docker Compose**: Essential for running the local PostgreSQL database reliably.

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Configure Environment Variables

Create your `.env` file (if you haven't already). It should contain the PostgreSQL URL for the docker container.

```bash
# In .env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/finance_db"
PRISMA_DATABASE_URL="postgresql://postgres:postgres@localhost:5432/finance_db"
JWT_SECRET="your_secure_local_development_key_32_chars"
PORT=4000

# Optional: Google OAuth
GOOGLE_CLIENT_ID="your_google_client_id"
GOOGLE_CLIENT_SECRET="your_google_client_secret"
GOOGLE_REDIRECT_URI="http://localhost:4000/api/v1/auth/oauth2/google/callback"
```

> [!TIP]
> Use the `.env.example` file as a template for all required variables.

## Step 3: Start the Local Database (Via Docker)

We use Docker to run a local PostgreSQL instance that perfectly mirrors production.

```bash
docker-compose up -d db
```
Wait a few seconds for the database container to become fully initialized.

## Step 4: Initialize Database with Prisma

Run these commands to generate the client, apply migrations, and seed the initial data (roles and test users).

```bash
# Generate Prisma Client
npx prisma generate

# Create and apply migrations (creates tables in PostgreSQL)
npx prisma migrate dev --name init

# Seed the database with test users and records
npx prisma db seed
```

## Step 4: Start the Application

```bash
# Start with hot-reloading for development
npm run dev
```

The API will be available at `http://localhost:4000/api/v1`.
The Swagger documentation will be available at `http://localhost:4000/api-docs`.

## Step 5: Verification

Run the health check endpoint:
```bash
curl http://localhost:4000/api/v1/health
```

Expected response: `{"status":"ok", ...}`

---

### Useful Commands

| Command | Description |
|---|---|
| `npm run test` | Run all unit and integration tests |
| `npx prisma studio` | Open a visual editor for your local database |
| `npm run lint` | Check for code style issues |
| `npm run build` | Compile TypeScript to JavaScript for production |
