# High-Level Design (HLD) — Finance Data Processing & Access Control Backend

## 1. System Overview

A modular monolith backend built with **Hexagonal Architecture (Ports & Adapters)** in TypeScript/Node.js. The system manages financial records, user roles/permissions, and dashboard analytics with JWT + OAuth2 authentication.

## 2. System Context Diagram

```mermaid
graph TB
    U[User / Frontend Client] -->|REST API| SYS[Finance Backend System]
    SYS -->|OAuth2| GOOGLE[Google OAuth2 Provider]
    SYS -->|SQL| DB[(PostgreSQL / Supabase)]
    SYS -->|Reads env| ENV[Environment Config]
```

## 3. Container Diagram

```mermaid
graph TB
    subgraph "Finance Backend (Node.js Process)"
        direction TB
        API[REST API Layer<br/>Express.js + Middleware]
        APP[Application Layer<br/>Use Cases / Services]
        DOM[Domain Layer<br/>Entities + Business Rules]
        INFRA[Infrastructure Layer<br/>Adapters: DB, JWT, OAuth]
    end

    subgraph "External Systems"
        SUPA[(Supabase PostgreSQL<br/>Production)]
        SQLITE[(SQLite<br/>Local Dev)]
        GOOG[Google OAuth2]
        SWAGGER[Swagger UI]
    end

    API --> APP --> DOM
    APP --> INFRA
    INFRA --> SUPA
    INFRA --> SQLITE
    INFRA --> GOOG
    API --> SWAGGER
```

## 4. Component Diagram

```mermaid
graph LR
    subgraph "Driving Adapters (Inbound)"
        R1[Auth Routes]
        R2[User Routes]
        R3[Finance Routes]
        R4[Dashboard Routes]
        C1[AuthController]
        C2[UserController]
        C3[FinanceController]
        C4[DashboardController]
    end

    subgraph "Application Core"
        subgraph "Inbound Ports (Use Cases)"
            P1[AuthUseCase]
            P2[UserManagementUseCase]
            P3[FinanceRecordUseCase]
            P4[DashboardUseCase]
        end
        subgraph "Services"
            S1[AuthService]
            S2[UserService]
            S3[FinanceRecordService]
            S4[DashboardService]
        end
        subgraph "Domain"
            E1[User Entity]
            E2[FinancialRecord Entity]
            E3[Role Entity]
            ER[Domain Errors]
        end
    end

    subgraph "Outbound Ports"
        OP1[UserRepositoryPort]
        OP2[FinanceRecordRepositoryPort]
        OP3[RoleRepositoryPort]
        OP4[TokenProviderPort]
        OP5[PasswordHasherPort]
        OP6[OAuthProviderPort]
    end

    subgraph "Driven Adapters (Outbound)"
        A1[UserPrismaRepository]
        A2[FinanceRecordPrismaRepository]
        A3[RolePrismaRepository]
        A4[JwtTokenService]
        A5[BcryptPasswordHasher]
        A6[GoogleOAuthService]
    end

    R1 --> C1 --> P1
    R2 --> C2 --> P2
    R3 --> C3 --> P3
    R4 --> C4 --> P4
    S1 -.implements.-> P1
    S2 -.implements.-> P2
    S3 -.implements.-> P3
    S4 -.implements.-> P4
    S1 --> OP1 & OP4 & OP5 & OP6
    S2 --> OP1 & OP3
    S3 --> OP2
    S4 --> OP2
    A1 -.implements.-> OP1
    A2 -.implements.-> OP2
    A3 -.implements.-> OP3
    A4 -.implements.-> OP4
    A5 -.implements.-> OP5
    A6 -.implements.-> OP6
```

## 5. Dependency Flow

```
Controllers → Inbound Ports (interfaces) ← Services → Outbound Ports (interfaces) ← Adapters
```
- Domain has **ZERO** framework dependencies (pure TypeScript)
- Application depends only on Domain
- Infrastructure depends on Application + Domain
- Dependencies always point **inward**

## 6. Deployment Architecture

```mermaid
graph TB
    subgraph "Local Dev (No Docker)"
        APP1[Node.js + tsx] --> SQLite[(SQLite File)]
    end
    subgraph "Local Dev (Docker)"
        DC[docker-compose] --> APP2[App Container]
        DC --> PG1[(PostgreSQL Container)]
        APP2 --> PG1
    end
    subgraph "Production"
        HOST[Cloud Host / Railway / Render] --> APP3[Node.js App]
        APP3 --> SUPA[(Supabase PostgreSQL)]
        APP3 --> GOOG[Google OAuth2]
    end
```

## 7. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Runtime | Node.js 20+ LTS | Server runtime |
| Language | TypeScript 5.x | Type safety |
| Framework | Express 4.x | HTTP server |
| ORM | Prisma 6.x | Database access |
| Auth | jsonwebtoken + google-auth-library | JWT + OAuth2 |
| Validation | Zod | Input validation |
| DI Container | Awilix | Dependency injection |
| Logging | Winston | Structured logging |
| API Docs | swagger-jsdoc + swagger-ui-express | OpenAPI 3.0 |
| Security | Helmet + CORS + Rate Limiting | HTTP hardening |
| Testing | Jest + Supertest + Testcontainers | Test pyramid |
| DB (Prod) | Supabase PostgreSQL | Production database |
| DB (Local) | SQLite / Docker PostgreSQL | Development database |

## 8. Cross-Cutting Concerns

| Concern | Implementation |
|---|---|
| Authentication | JWT Bearer tokens + Google OAuth2 |
| Authorization | RBAC middleware (VIEWER/ANALYST/ADMIN) |
| Error Handling | RFC 7807 ProblemDetail via global error handler |
| Logging | Winston with request correlation IDs |
| Rate Limiting | express-rate-limit per IP |
| Input Validation | Zod schemas in validation middleware |
| API Documentation | Auto-generated Swagger UI |
| Soft Delete | `deleted` boolean flag on FinancialRecord |
| Pagination | Cursor/offset based, 30 items default |
| Search | Full-text search on notes + category |
