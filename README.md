# Finance Dashboard Backend

A production-ready, modular monolith backend built with **Hexagonal Architecture** (Ports and Adapters) mapping to a Domain-Driven Design (DDD) approach. Built using **TypeScript**, **Node.js**, **Express**, and **Prisma**.

## Features

- **Hexagonal Architecture :** Clear separation between Domain (pure business logic), Application (use cases), and Infrastructure (web/DB adapters).
- **Authentication:** Local JWT strategy and Google OAuth2 integration.
- **RBAC:** Three-tier role-based access control (VIEWER, ANALYST, ADMIN).
- **Standardized Error Handling:** Global error handling mapping to RFC 7807 `ProblemDetail` responses.
- **Data Scoping:** Endpoint visibility mapped to user roles (Viewers see only their own data).
- **Testing:** Comprehensive test suite mapping unit to integration tests (`jest`, `supertest`).
- **Database agnostic in Dev:** Uses SQLite for zero-setup local dev and PostgreSQL for production.

## Documentation index

- **[Installation Guide](docs/LOCAL_SETUP.md)**: Detailed local setup and Prisma instructions.
- **[Postman Testing Guide](docs/POSTMAN_GUIDE.md)**: How to use the pre-configured Postman collection.
- **[Deployment Guide](docs/DEPLOYMENT_GUIDE.md)**: Steps for deploying to Render.

## Getting Started (Quickstart)

1. **Install dependencies:** `npm install`
2. **Environment:** `cp .env.example .env`
3. **Database:** `npx prisma generate && npx prisma migrate dev && npx prisma db seed`
4. **Run:** `npm run dev`

---

## Testing with Postman

We have provided a ready-to-use collection: **[finance-api.postman_collection.json](finance-api.postman_collection.json)**.
Import this into Postman and use the **Login** request to automatically authenticate all subsequent calls.

## Render Deployment (Blueprint)

This project is optimized for deployment on **[Render](https://render.com/)** via the provided `render.yaml` Blueprint.

1. Connect your GitHub/GitLab repo to Render.
2. Select **Blueprints** and connect the repository.
3. Render will provision the Database and Web Service automatically.

---

## Architecture Map

```
src/
├── domain/            # Pure TypeScript entities, types, and logic errors.
├── application/       # Inbound/Outbound ports (interfaces) + use case services.
├── infrastructure/    # Frameworks (Express, Zod) + Database (Prisma).
│   ├── config/
│   ├── docs/          # Swagger
│   ├── logging/       # Winston
│   ├── persistence/   # Repos and Prisma mappers
│   ├── security/      # JWT, Bcrypt, Google OAuth
│   └── web/           # Controllers, Routes, Middleware, Validation schemas
├── app.ts             # Express assembly
├── container.ts       # Awilix DI setup
└── server.ts          # Process entry
```
