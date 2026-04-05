# Finance Dashboard Backend

A production-ready, modular monolith backend built with **Hexagonal Architecture** (Ports and Adapters) mapping to a Domain-Driven Design (DDD) approach. Built using **TypeScript**, **Node.js**, **Express**, and **Prisma**.

## Features

- **Hexagonal Architecture :** Clear separation between Domain (pure business logic), Application (use cases), and Infrastructure (web/DB adapters).
- **Authentication:** Local JWT strategy and Google OAuth2 integration.
- **RBAC:** Three-tier role-based access control (VIEWER, ANALYST, ADMIN).
- **Standardized Error Handling:** Global error handling mapping to RFC 7807 `ProblemDetail` responses.
- **Data Scoping:** Endpoint visibility mapped to user roles (Viewers see only their own data).
- **Testing:** Comprehensive test suite mapping unit to integration tests (`jest`, `supertest`).
- **Database:** Standardized on **PostgreSQL** for both local dev (via Docker Compose) and production (Render).
- **Authentication:** Local JWT strategy and Google OAuth2 integration.
- **RBAC:** Three-tier role-based access control (VIEWER, ANALYST, ADMIN).
- **Standardized Error Handling:** Global error handling mapping to RFC 7807 `ProblemDetail` responses.
- **Data Scoping:** Endpoint visibility mapped to user roles (Viewers see only their own data).
- **Testing:** Comprehensive test suite mapping unit to integration tests (`jest`, `supertest`).

## Documentation Index

- **[Local Setup Guide](docs/LOCAL_SETUP.md)**: Detailed Docker and PostgreSQL instructions.
- **[Postman Guide](docs/POSTMAN_GUIDE.md)**: How to use the pre-configured Postman collection.
- **[Deployment Guide](docs/DEPLOYMENT_GUIDE.md)**: Steps for deploying to Render.

## Getting Started (Quickstart)

1. **Install dependencies:** `npm install`
2. **Environment:** `cp .env.example .env`
3. **Database (Local):** `docker-compose up -d db`
4. **Prisma Setup:** `npx prisma generate && npx prisma migrate dev && npx prisma db seed`
5. **Run:** `npm run dev` (API available at `http://localhost:4000/api/v1`)

---

## Testing with Postman

We have provided a ready-to-use collection: **[finance-api.postman_collection.json](finance-api.postman_collection.json)**.
Import this into Postman and use the **Login (Admin)** request to automatically authenticate all subsequent calls.

## Render Deployment (Blueprint)

This project is optimized for deployment on **[Render](https://render.com/)** via the provided `render.yaml` Blueprint.

1. Connect your GitHub/GitLab repo to Render.
2. Select **Blueprints** and connect the repository.
3. Render will provision the Database and Web Service automatically.

---

## Architecture Map

```
src/
├── domain/            # Pure TypeScript entities and domain logic (No dependencies).
├── application/       # Inbound/Outbound ports (interfaces) + use case services.
├── infrastructure/    # Frameworks (Express, Zod) + Database (Prisma).
│   ├── config/        # Environment configuration
│   ├── docs/          # Swagger OpenAPI
│   ├── logging/       # Winston Logger
│   ├── persistence/   # Prisma Repositories and Data Mappers
│   ├── security/      # JWT, Bcrypt, Google OAuth Service
│   └── web/           # Controllers, Routes, Middleware, Validation schemas
├── app.ts             # Express application assembly
├── container.ts       # Awilix Dependency Injection
└── server.ts          # Process entry point
```
