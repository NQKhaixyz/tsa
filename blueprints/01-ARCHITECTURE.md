# 01 - SYSTEM ARCHITECTURE

> **Ref**: IDEA.MD Section 1 & 5
> **Architecture**: Modular Monolith
> **Rationale**: Single developer, minimize infrastructure cost, easy to evolve into microservices later.

---

## Section 1: High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     CLIENTS                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │  Web Browser  │  │  Mobile PWA  │  │  Admin Panel │  │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  │
└─────────┼─────────────────┼─────────────────┼───────────┘
          │                 │                 │
          ▼                 ▼                 ▼
┌─────────────────────────────────────────────────────────┐
│                  NGINX (Reverse Proxy)                    │
│  - SSL termination (Let's Encrypt)                       │
│  - Static file serving for Next.js                       │
│  - Proxy /api/* to Spring Boot                           │
└─────────────────────┬───────────────────────────────────┘
                      │
          ┌───────────┴───────────┐
          ▼                       ▼
┌──────────────────┐   ┌──────────────────┐
│   NEXT.JS APP    │   │  SPRING BOOT APP │
│   (Port 3000)    │   │   (Port 8080)    │
│                  │   │                  │
│  - SSR/SSG pages │   │  - REST API      │
│  - SEO content   │   │  - Business Logic│
│  - SPA exam UI   │   │  - JWT Auth      │
└──────────────────┘   │  - Scoring Engine│
                       └────────┬─────────┘
                                │
                   ┌────────────┼────────────┐
                   ▼            ▼            ▼
            ┌───────────┐ ┌─────────┐ ┌──────────┐
            │ PostgreSQL│ │  Redis  │ │ MinIO/S3 │
            │ (Port 5432│ │(Port 6379│ │(Port 9000│
            │           │ │         │ │          │
            │ - Users   │ │ - Exam  │ │ - Images │
            │ - Exams   │ │   sessions│ │ - PDFs  │
            │ - Questions│ │ - Timer │ │          │
            │ - Answers │ │ - Cache │ │          │
            └───────────┘ └─────────┘ └──────────┘
```

---

## Section 2: Tech Stack (Exact Versions)

### Backend
| Technology | Version | Purpose |
|-----------|---------|---------|
| Java | 21 (LTS) | Language runtime |
| Spring Boot | 3.2.x | Application framework |
| Spring Data JPA | (included) | ORM / Database access |
| Spring Security | (included) | Authentication & authorization |
| Spring Validation | (included) | Request validation |
| Spring Cache | (included) | Cache abstraction |
| Hibernate | 6.x (included) | JPA implementation |
| Flyway | 10.x | Database migrations |
| Lombok | 1.18.x | Boilerplate reduction |
| MapStruct | 1.5.x | DTO <-> Entity mapping |
| jjwt (io.jsonwebtoken) | 0.12.x | JWT token handling |
| SpringDoc OpenAPI | 2.3.x | Swagger/API docs |
| Lettuce | (included via spring-data-redis) | Redis client |

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| Node.js | 20 (LTS) | Runtime |
| Next.js | 14.x | React framework (App Router) |
| React | 18.x | UI library |
| TypeScript | 5.x | Type safety |
| Tailwind CSS | 3.x | Utility-first styling |
| Zustand | 4.x | State management |
| Recharts | 2.x | Charts for analytics |
| KaTeX | 0.16.x | LaTeX math rendering |
| Axios | 1.x | HTTP client |
| React Hook Form | 7.x | Form handling |
| Zod | 3.x | Schema validation |

### Infrastructure
| Technology | Version | Purpose |
|-----------|---------|---------|
| Docker | 24+ | Containerization |
| Docker Compose | 3.8+ | Multi-container orchestration |
| Nginx | 1.25+ | Reverse proxy, SSL |
| PostgreSQL | 16.x | Primary database |
| Redis | 7.x | Cache, session store |
| MinIO | latest | S3-compatible object storage |

---

## Section 3: Project Directory Structure

### Backend (Spring Boot)

```
backend/
├── pom.xml (or build.gradle)
├── Dockerfile
├── src/
│   ├── main/
│   │   ├── java/com/tsamaster/
│   │   │   ├── TsaMasterApplication.java
│   │   │   │
│   │   │   ├── config/
│   │   │   │   ├── SecurityConfig.java
│   │   │   │   ├── RedisConfig.java
│   │   │   │   ├── CorsConfig.java
│   │   │   │   ├── SwaggerConfig.java
│   │   │   │   └── WebConfig.java
│   │   │   │
│   │   │   ├── modules/
│   │   │   │   ├── auth/
│   │   │   │   │   ├── controller/AuthController.java
│   │   │   │   │   ├── service/AuthService.java
│   │   │   │   │   ├── dto/LoginRequest.java
│   │   │   │   │   ├── dto/LoginResponse.java
│   │   │   │   │   ├── dto/RegisterRequest.java
│   │   │   │   │   └── security/
│   │   │   │   │       ├── JwtTokenProvider.java
│   │   │   │   │       ├── JwtAuthenticationFilter.java
│   │   │   │   │       └── UserDetailsServiceImpl.java
│   │   │   │   │
│   │   │   │   ├── user/
│   │   │   │   │   ├── controller/UserController.java
│   │   │   │   │   ├── service/UserService.java
│   │   │   │   │   ├── repository/UserRepository.java
│   │   │   │   │   ├── entity/User.java
│   │   │   │   │   ├── dto/UserProfileResponse.java
│   │   │   │   │   └── mapper/UserMapper.java
│   │   │   │   │
│   │   │   │   ├── exam/
│   │   │   │   │   ├── controller/ExamController.java
│   │   │   │   │   ├── controller/AdminExamController.java
│   │   │   │   │   ├── service/ExamService.java
│   │   │   │   │   ├── repository/ExamRepository.java
│   │   │   │   │   ├── repository/ExamQuestionRepository.java
│   │   │   │   │   ├── entity/Exam.java
│   │   │   │   │   ├── entity/ExamQuestion.java
│   │   │   │   │   ├── dto/ExamListResponse.java
│   │   │   │   │   ├── dto/ExamDetailResponse.java
│   │   │   │   │   ├── dto/CreateExamRequest.java
│   │   │   │   │   └── mapper/ExamMapper.java
│   │   │   │   │
│   │   │   │   ├── question/
│   │   │   │   │   ├── controller/AdminQuestionController.java
│   │   │   │   │   ├── service/QuestionService.java
│   │   │   │   │   ├── repository/QuestionRepository.java
│   │   │   │   │   ├── entity/Question.java
│   │   │   │   │   ├── dto/QuestionRequest.java
│   │   │   │   │   ├── dto/QuestionResponse.java
│   │   │   │   │   └── mapper/QuestionMapper.java
│   │   │   │   │
│   │   │   │   ├── session/
│   │   │   │   │   ├── controller/TestSessionController.java
│   │   │   │   │   ├── service/TestSessionService.java
│   │   │   │   │   ├── service/RedisSessionService.java
│   │   │   │   │   ├── repository/TestSessionRepository.java
│   │   │   │   │   ├── repository/AnswerRepository.java
│   │   │   │   │   ├── entity/TestSession.java
│   │   │   │   │   ├── entity/Answer.java
│   │   │   │   │   ├── dto/StartExamResponse.java
│   │   │   │   │   ├── dto/SubmitAnswerRequest.java
│   │   │   │   │   ├── dto/ExamResultResponse.java
│   │   │   │   │   └── mapper/SessionMapper.java
│   │   │   │   │
│   │   │   │   ├── analytics/
│   │   │   │   │   ├── controller/AnalyticsController.java
│   │   │   │   │   ├── service/AnalyticsService.java
│   │   │   │   │   ├── dto/OverviewResponse.java
│   │   │   │   │   ├── dto/TopicScoreDto.java
│   │   │   │   │   └── dto/HistoryResponse.java
│   │   │   │   │
│   │   │   │   ├── payment/
│   │   │   │   │   ├── controller/PaymentWebhookController.java
│   │   │   │   │   ├── service/PaymentService.java
│   │   │   │   │   ├── entity/Transaction.java
│   │   │   │   │   ├── repository/TransactionRepository.java
│   │   │   │   │   └── dto/PaymentCallbackDto.java
│   │   │   │   │
│   │   │   │   └── common/
│   │   │   │       ├── entity/BaseEntity.java
│   │   │   │       ├── entity/Subject.java
│   │   │   │       ├── entity/Topic.java
│   │   │   │       ├── repository/SubjectRepository.java
│   │   │   │       ├── repository/TopicRepository.java
│   │   │   │       ├── dto/ApiResponse.java
│   │   │   │       ├── dto/PageResponse.java
│   │   │   │       ├── exception/GlobalExceptionHandler.java
│   │   │   │       ├── exception/ResourceNotFoundException.java
│   │   │   │       ├── exception/BusinessException.java
│   │   │   │       └── enums/
│   │   │   │           ├── Role.java
│   │   │   │           ├── SubscriptionType.java
│   │   │   │           ├── QuestionType.java
│   │   │   │           ├── ExamStatus.java
│   │   │   │           ├── ExamType.java
│   │   │   │           └── SessionStatus.java
│   │   │   │
│   │   │   └── ... (Application entry point already listed)
│   │   │
│   │   └── resources/
│   │       ├── application.yml
│   │       ├── application-dev.yml
│   │       ├── application-prod.yml
│   │       └── db/migration/
│   │           ├── V1__create_users_table.sql
│   │           ├── V2__create_subjects_topics.sql
│   │           ├── V3__create_questions.sql
│   │           ├── V4__create_exams.sql
│   │           ├── V5__create_sessions_answers.sql
│   │           └── V6__create_transactions.sql
│   │
│   └── test/
│       └── java/com/tsamaster/
│           ├── modules/auth/service/AuthServiceTest.java
│           ├── modules/session/service/TestSessionServiceTest.java
│           └── modules/analytics/service/AnalyticsServiceTest.java
```

### Frontend (Next.js)

```
frontend/
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.mjs
├── Dockerfile
├── public/
│   ├── logo.svg
│   └── favicon.ico
├── src/
│   ├── app/
│   │   ├── layout.tsx                  (Root layout with providers)
│   │   ├── page.tsx                    (Landing/Home page)
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── (main)/
│   │   │   ├── layout.tsx              (Authenticated layout with sidebar)
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── exams/
│   │   │   │   ├── page.tsx            (Exam list)
│   │   │   │   └── [id]/
│   │   │   │       ├── page.tsx        (Exam detail)
│   │   │   │       ├── take/page.tsx   (Exam taking interface)
│   │   │   │       └── result/page.tsx (Exam result)
│   │   │   ├── analytics/page.tsx
│   │   │   └── profile/page.tsx
│   │   └── admin/
│   │       ├── layout.tsx
│   │       ├── dashboard/page.tsx
│   │       ├── questions/
│   │       │   ├── page.tsx
│   │       │   └── [id]/page.tsx
│   │       ├── exams/
│   │       │   ├── page.tsx
│   │       │   └── [id]/page.tsx
│   │       └── users/page.tsx
│   │
│   ├── components/
│   │   ├── ui/                         (Reusable UI primitives)
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Badge.tsx
│   │   │   └── Spinner.tsx
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── Footer.tsx
│   │   ├── exam/
│   │   │   ├── ExamCard.tsx
│   │   │   ├── QuestionDisplay.tsx
│   │   │   ├── AnswerOption.tsx
│   │   │   ├── ExamTimer.tsx
│   │   │   ├── QuestionNavigator.tsx
│   │   │   └── MathRenderer.tsx        (KaTeX wrapper)
│   │   └── analytics/
│   │       ├── RadarChart.tsx
│   │       ├── ProgressChart.tsx
│   │       └── WeaknessCard.tsx
│   │
│   ├── lib/
│   │   ├── api.ts                      (Axios instance + interceptors)
│   │   ├── auth.ts                     (Token management)
│   │   └── utils.ts                    (Utility functions)
│   │
│   ├── stores/
│   │   ├── authStore.ts                (Zustand: user, token)
│   │   └── examStore.ts               (Zustand: current exam state)
│   │
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useExam.ts
│   │   └── useCountdown.ts
│   │
│   └── types/
│       ├── user.ts
│       ├── exam.ts
│       ├── question.ts
│       └── analytics.ts
```

---

## Section 4: Module Dependency Rules

The modular monolith follows these dependency rules:

```
common <── auth
common <── user
common <── question
common <── exam ──> question
common <── session ──> exam, question, user
common <── analytics ──> session, question
common <── payment ──> user
```

**Rules**:
1. `common` module has NO dependencies on other modules.
2. Each module can depend on `common` and explicitly listed modules only.
3. Modules communicate via service injection, NOT direct repository access across modules.
4. Cross-module calls go through service interfaces.

---

## Section 5: Configuration Files

### application.yml (template)

```yaml
spring:
  application:
    name: tsa-master
  profiles:
    active: dev

  datasource:
    url: jdbc:postgresql://${DB_HOST:localhost}:${DB_PORT:5432}/${DB_NAME:tsamaster}
    username: ${DB_USER:postgres}
    password: ${DB_PASSWORD:postgres}
    driver-class-name: org.postgresql.Driver

  jpa:
    hibernate:
      ddl-auto: validate  # Flyway handles migrations
    show-sql: false
    properties:
      hibernate:
        format_sql: true
        dialect: org.hibernate.dialect.PostgreSQLDialect

  flyway:
    enabled: true
    locations: classpath:db/migration

  data:
    redis:
      host: ${REDIS_HOST:localhost}
      port: ${REDIS_PORT:6379}
      password: ${REDIS_PASSWORD:}

server:
  port: 8080

app:
  jwt:
    secret: ${JWT_SECRET:your-256-bit-secret-key-change-in-production}
    expiration-ms: 86400000  # 24 hours
  cors:
    allowed-origins: ${CORS_ORIGINS:http://localhost:3000}
```

---

## Section 6: Agent Implementation Steps

1. Create the backend project using Spring Initializr or manually with `pom.xml`/`build.gradle`.
2. Set up the directory structure as defined in Section 3.
3. Create `BaseEntity.java` in `common/entity/`.
4. Create all enum classes in `common/enums/`.
5. Create `ApiResponse.java` and `GlobalExceptionHandler.java`.
6. Set up `application.yml` with profiles.
7. Verify the project compiles with `./mvnw clean compile`.
8. Create the frontend project with `npx create-next-app@14`.
9. Install all frontend dependencies listed in Section 2.
10. Set up the directory structure as defined in Section 3.
11. Verify with `npm run build`.
