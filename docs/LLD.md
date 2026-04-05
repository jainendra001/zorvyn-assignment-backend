# Low-Level Design (LLD) — Finance Data Processing & Access Control Backend

## 1. Database Schema (ERD)

```mermaid
erDiagram
    User {
        uuid id PK
        string email UK
        string passwordHash "nullable for OAuth"
        string firstName
        string lastName
        string status "ACTIVE | INACTIVE"
        string oauthProvider "google | null"
        string oauthId "nullable"
        datetime createdAt
        datetime updatedAt
    }
    Role {
        uuid id PK
        string name UK "VIEWER | ANALYST | ADMIN"
        string description
    }
    UserRole {
        uuid userId FK
        uuid roleId FK
    }
    FinancialRecord {
        uuid id PK
        uuid userId FK
        float amount
        string type "INCOME | EXPENSE"
        string category
        datetime date
        string notes "nullable"
        boolean deleted "soft delete"
        datetime createdAt
        datetime updatedAt
    }

    User ||--o{ UserRole : has
    Role ||--o{ UserRole : assignedTo
    User ||--o{ FinancialRecord : owns
```

## 2. Domain Entity Class Diagram

```mermaid
classDiagram
    class User {
        +string id
        +string email
        +string firstName
        +string lastName
        +UserStatus status
        +string? oauthProvider
        +string? oauthId
        +RoleName[] roles
        +Date createdAt
        +Date updatedAt
        +hasRole(role: RoleName): boolean
        +isActive(): boolean
        +canViewAllRecords(): boolean
        +canManageRecords(): boolean
        +canManageUsers(): boolean
    }

    class FinancialRecord {
        +string id
        +string userId
        +number amount
        +RecordType type
        +string category
        +string date
        +string? notes
        +boolean deleted
        +Date createdAt
        +Date updatedAt
        +isIncome(): boolean
        +isExpense(): boolean
    }

    class Role {
        +string id
        +RoleName name
        +string? description
    }

    class UserStatus {
        <<enumeration>>
        ACTIVE
        INACTIVE
    }

    class RecordType {
        <<enumeration>>
        INCOME
        EXPENSE
    }

    class RoleName {
        <<enumeration>>
        VIEWER
        ANALYST
        ADMIN
    }
```

## 3. Authentication Flows

### 3.1 JWT Login Flow
```mermaid
sequenceDiagram
    participant C as Client
    participant MW as Auth Middleware
    participant AC as AuthController
    participant AS as AuthService
    participant UR as UserRepository
    participant PH as PasswordHasher
    participant TP as TokenProvider

    C->>AC: POST /api/v1/auth/login {email, password}
    AC->>AS: login(email, password)
    AS->>UR: findByEmail(email)
    UR-->>AS: User (with roles)
    AS->>PH: compare(password, user.passwordHash)
    PH-->>AS: true
    AS->>TP: generateToken({userId, roles})
    TP-->>AS: JWT string
    AS-->>AC: {accessToken, expiresIn, user}
    AC-->>C: 200 OK {accessToken, expiresIn, user}
```

### 3.2 Google OAuth2 Flow
```mermaid
sequenceDiagram
    participant C as Client
    participant AC as AuthController
    participant AS as AuthService
    participant OA as GoogleOAuthService
    participant UR as UserRepository
    participant TP as TokenProvider

    C->>AC: POST /api/v1/auth/oauth2/google {code}
    AC->>AS: oauthLogin("google", code)
    AS->>OA: exchangeCode(code)
    OA->>OA: Exchange code with Google API
    OA-->>AS: {email, firstName, lastName, googleId}
    AS->>UR: findByOAuthId("google", googleId)
    alt User exists
        UR-->>AS: existing User
    else New user
        AS->>UR: create({email, oauthProvider, oauthId, ...})
        UR-->>AS: new User (with VIEWER role)
    end
    AS->>TP: generateToken({userId, roles})
    TP-->>AS: JWT string
    AS-->>AC: {accessToken, expiresIn, user}
    AC-->>C: 200 OK
```

## 4. RBAC Authorization Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant AM as AuthMiddleware
    participant AZ as AuthorizeMiddleware
    participant CT as Controller
    participant SV as Service

    C->>AM: Request with Authorization: Bearer <token>
    AM->>AM: jwt.verify(token)
    alt Token valid
        AM->>AM: Attach user to req.user
        AM->>AZ: next()
        AZ->>AZ: Check req.user.roles vs allowedRoles
        alt Has required role
            AZ->>CT: next()
            CT->>SV: Execute business logic
            SV-->>C: 200 OK + data
        else Insufficient role
            AZ-->>C: 403 Forbidden (ProblemDetail)
        end
    else Token invalid/expired
        AM-->>C: 401 Unauthorized (ProblemDetail)
    end
```

## 5. Error Handling Flow

```mermaid
flowchart TD
    REQ[Incoming Request] --> MW[Middleware Stack]
    MW --> CTRL[Controller]
    CTRL --> SVC[Service]
    SVC --> |Success| RES[Response]
    SVC --> |Domain Error| DE[DomainError thrown]
    CTRL --> |Validation Error| VE[ZodError thrown]
    MW --> |Auth Error| AE[UnauthorizedError thrown]

    DE --> GEH[Global Error Handler]
    VE --> GEH
    AE --> GEH

    GEH --> |Map to RFC 7807| PD[ProblemDetail JSON]
    GEH --> |Log error| LOG[Winston Logger]
    PD --> CLIENT[Client receives structured error]

    subgraph "Error Mapping"
        direction LR
        M1["NotFoundError → 404"]
        M2["ValidationError → 400"]
        M3["UnauthorizedError → 401"]
        M4["ForbiddenError → 403"]
        M5["ConflictError → 409"]
        M6["BusinessRuleError → 422"]
        M7["Unknown → 500"]
    end
```

## 6. API Contracts

### 6.1 Authentication
| Method | Endpoint | Body | Response | Auth |
|---|---|---|---|---|
| POST | `/api/v1/auth/register` | `{email, password, firstName, lastName}` | `201 {id, email, ...}` | No |
| POST | `/api/v1/auth/login` | `{email, password}` | `200 {accessToken, expiresIn, user}` | No |
| POST | `/api/v1/auth/oauth2/google` | `{code, redirectUri}` | `200 {accessToken, expiresIn, user}` | No |
| GET | `/api/v1/auth/me` | — | `200 {user with roles}` | Yes |

### 6.2 Users
| Method | Endpoint | Body/Query | Response | Roles |
|---|---|---|---|---|
| GET | `/api/v1/users` | `?page=1&limit=30&search=` | `200 {data[], meta}` | ADMIN |
| GET | `/api/v1/users/:id` | — | `200 {user}` | ADMIN |
| PUT | `/api/v1/users/:id` | `{firstName?, lastName?, email?}` | `200 {user}` | ADMIN |
| PATCH | `/api/v1/users/:id/status` | `{status: "ACTIVE"|"INACTIVE"}` | `200 {user}` | ADMIN |
| PUT | `/api/v1/users/:id/roles` | `{roles: ["ADMIN"]}` | `200 {user}` | ADMIN |

### 6.3 Financial Records
| Method | Endpoint | Body/Query | Response | Roles |
|---|---|---|---|---|
| GET | `/api/v1/records` | `?type=&category=&startDate=&endDate=&search=&page=1&limit=30&sortBy=date&sortOrder=desc` | `200 {data[], meta}` | ALL (scoped) |
| GET | `/api/v1/records/:id` | — | `200 {record}` | ALL (scoped) |
| POST | `/api/v1/records` | `{amount, type, category, date, notes?}` | `201 {record}` | ADMIN |
| PUT | `/api/v1/records/:id` | `{amount?, type?, ...}` | `200 {record}` | ADMIN |
| DELETE | `/api/v1/records/:id` | — | `204` | ADMIN |

### 6.4 Dashboard
| Method | Endpoint | Query | Response | Roles |
|---|---|---|---|---|
| GET | `/api/v1/dashboard/summary` | `?startDate=&endDate=` | `200 {totalIncome, totalExpenses, netBalance, recordCount}` | ALL (scoped) |
| GET | `/api/v1/dashboard/category-totals` | `?type=&startDate=&endDate=` | `200 {categories[]}` | ANALYST, ADMIN |
| GET | `/api/v1/dashboard/trends` | `?period=monthly&months=12` | `200 {trends[]}` | ANALYST, ADMIN |
| GET | `/api/v1/dashboard/recent-activity` | `?limit=10` | `200 {records[]}` | ALL (scoped) |

## 7. Pagination Response Format

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "limit": 30,
    "totalItems": 150,
    "totalPages": 5,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

## 8. Dependency Injection (Awilix Container)

```mermaid
graph TD
    subgraph "Container Registration"
        direction TB
        subgraph "Outbound Adapters"
            PR[prismaClient: PrismaClient]
            UR[userRepository: UserPrismaRepository]
            FR[financeRecordRepository: FinanceRecordPrismaRepository]
            RR[roleRepository: RolePrismaRepository]
            TP[tokenProvider: JwtTokenService]
            PH[passwordHasher: BcryptPasswordHasher]
            OA[oauthProvider: GoogleOAuthService]
        end
        subgraph "Application Services"
            AS[authService: AuthService]
            US[userService: UserService]
            FS[financeRecordService: FinanceRecordService]
            DS[dashboardService: DashboardService]
        end
        subgraph "Controllers"
            AC[authController: AuthController]
            UC[userController: UserController]
            FC[financeController: FinanceController]
            DC[dashboardController: DashboardController]
        end
    end

    AC -->|depends on| AS
    UC -->|depends on| US
    FC -->|depends on| FS
    DC -->|depends on| DS
    AS -->|depends on| UR & TP & PH & OA & RR
    US -->|depends on| UR & RR
    FS -->|depends on| FR
    DS -->|depends on| FR
```

## 9. File Structure

```
finance-backend/
├── docs/HLD.md, LLD.md
├── prisma/schema.prisma, seed.ts
├── src/
│   ├── domain/            # ZERO dependencies
│   │   ├── entities/      # User.ts, FinancialRecord.ts, Role.ts
│   │   ├── types.ts       # Enums and type aliases
│   │   └── errors.ts      # Domain error classes
│   ├── application/       # Depends only on domain
│   │   ├── ports/         # inbound.ts (use cases), outbound.ts (repos)
│   │   ├── dto.ts         # All DTOs
│   │   └── services/      # Auth, User, Finance, Dashboard
│   ├── infrastructure/    # Depends on application + domain
│   │   ├── config/        # Environment configuration
│   │   ├── persistence/   # Prisma repos, mappers
│   │   ├── security/      # JWT, Bcrypt, Google OAuth
│   │   ├── web/           # Controllers, routes, middleware, validation
│   │   ├── logging/       # Winston setup
│   │   └── docs/          # Swagger config
│   ├── container.ts       # Awilix DI container
│   ├── app.ts             # Express app assembly
│   └── server.ts          # HTTP server entry point
├── tests/unit/, integration/, helpers/
├── docker-compose.yml, Dockerfile
└── package.json, tsconfig.json
```
