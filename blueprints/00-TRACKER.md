# TSA MASTER - IMPLEMENTATION TRACKER

> **Purpose**: This file is the master tracker for LLM coding agents working on the TSA Master (OpenTSA) project. Update status after completing each task. Read the corresponding blueprint file for detailed implementation instructions before starting any task.

## Blueprint Files Index

| # | File | Description | Status |
|---|------|-------------|--------|
| 01 | `01-ARCHITECTURE.md` | System architecture, tech stack, project structure | NOT_STARTED |
| 02 | `02-DATABASE.md` | Database schema, entities, migrations | NOT_STARTED |
| 03 | `03-BACKEND-API.md` | Spring Boot REST API endpoints | NOT_STARTED |
| 04 | `04-AUTH-SECURITY.md` | Authentication, JWT, Spring Security | NOT_STARTED |
| 05 | `05-EXAM-ENGINE.md` | Exam session management, scoring, Redis | NOT_STARTED |
| 06 | `06-ANALYTICS.md` | Analytics, weakness detection, adaptive learning | NOT_STARTED |
| 07 | `07-FRONTEND.md` | Next.js frontend, pages, components | NOT_STARTED |
| 08 | `08-PAYMENT.md` | Payment integration (Momo/VNPAY/Casso) | NOT_STARTED |
| 09 | `09-INFRASTRUCTURE.md` | Docker, Nginx, deployment, CI/CD | NOT_STARTED |
| 10 | `10-CONVENTIONS.md` | Code conventions, naming, error handling | NOT_STARTED |

---

## Implementation Order (Recommended)

Follow this order strictly. Each phase depends on the previous one.

### Phase 1: Foundation (Must complete first)
- [ ] **Task 1.1**: Project scaffolding (see `01-ARCHITECTURE.md` Section 1-3)
- [ ] **Task 1.2**: Code conventions setup (see `10-CONVENTIONS.md`)
- [ ] **Task 1.3**: Database schema & entities (see `02-DATABASE.md`)
- [ ] **Task 1.4**: Database migrations with Flyway (see `02-DATABASE.md` Section 4)

### Phase 2: Core Backend
- [ ] **Task 2.1**: Spring Security + JWT auth (see `04-AUTH-SECURITY.md`)
- [ ] **Task 2.2**: User registration & login API (see `03-BACKEND-API.md` Section 1)
- [ ] **Task 2.3**: User profile API (see `03-BACKEND-API.md` Section 1)
- [ ] **Task 2.4**: Admin question CRUD API (see `03-BACKEND-API.md` Section 2)
- [ ] **Task 2.5**: Admin exam CRUD API (see `03-BACKEND-API.md` Section 3)

### Phase 3: Exam Engine
- [ ] **Task 3.1**: Redis configuration & session management (see `05-EXAM-ENGINE.md` Section 1-2)
- [ ] **Task 3.2**: Start exam flow (see `05-EXAM-ENGINE.md` Section 3)
- [ ] **Task 3.3**: Submit answer (auto-save to Redis) (see `05-EXAM-ENGINE.md` Section 4)
- [ ] **Task 3.4**: Finish exam & scoring logic (see `05-EXAM-ENGINE.md` Section 5)
- [ ] **Task 3.5**: Anti-cheat time validation (see `05-EXAM-ENGINE.md` Section 6)

### Phase 4: Analytics
- [ ] **Task 4.1**: Score overview & radar chart API (see `06-ANALYTICS.md` Section 1)
- [ ] **Task 4.2**: Topic weakness detection (see `06-ANALYTICS.md` Section 2)
- [ ] **Task 4.3**: History & progress tracking (see `06-ANALYTICS.md` Section 3)

### Phase 5: Frontend
- [ ] **Task 5.1**: Next.js project setup & layout (see `07-FRONTEND.md` Section 1-2)
- [ ] **Task 5.2**: Auth pages (login/register) (see `07-FRONTEND.md` Section 3)
- [ ] **Task 5.3**: Exam list & detail pages (see `07-FRONTEND.md` Section 4)
- [ ] **Task 5.4**: Exam taking interface (see `07-FRONTEND.md` Section 5)
- [ ] **Task 5.5**: Results & review page (see `07-FRONTEND.md` Section 6)
- [ ] **Task 5.6**: Analytics dashboard (see `07-FRONTEND.md` Section 7)
- [ ] **Task 5.7**: Admin panel (see `07-FRONTEND.md` Section 8)

### Phase 6: Payment & Premium
- [ ] **Task 6.1**: Payment models & webhook handler (see `08-PAYMENT.md` Section 1-2)
- [ ] **Task 6.2**: Premium access control middleware (see `08-PAYMENT.md` Section 3)
- [ ] **Task 6.3**: Coin/Xu balance system (see `08-PAYMENT.md` Section 4)

### Phase 7: Deployment
- [ ] **Task 7.1**: Dockerfiles (backend + frontend) (see `09-INFRASTRUCTURE.md` Section 1)
- [ ] **Task 7.2**: Docker Compose (full stack) (see `09-INFRASTRUCTURE.md` Section 2)
- [ ] **Task 7.3**: Nginx config & SSL (see `09-INFRASTRUCTURE.md` Section 3)
- [ ] **Task 7.4**: CI/CD pipeline (see `09-INFRASTRUCTURE.md` Section 4)

---

## Status Legend

| Status | Meaning |
|--------|---------|
| `NOT_STARTED` | Work has not begun |
| `IN_PROGRESS` | Currently being implemented |
| `BLOCKED` | Blocked by dependency or issue |
| `REVIEW` | Code complete, needs review |
| `DONE` | Fully implemented and tested |

---

## Agent Instructions

1. **Before starting any task**: Read the corresponding blueprint file completely.
2. **Update this tracker**: Change task status as you progress.
3. **Follow the implementation order**: Do not skip phases unless explicitly told.
4. **Test each task**: Write unit tests for backend logic, verify frontend renders correctly.
5. **Commit convention**: Use conventional commits (`feat:`, `fix:`, `chore:`, `docs:`).
6. **When stuck**: Note the blocker in the task status and move to the next independent task.
7. **File paths matter**: Each blueprint specifies exact file paths. Follow them.

---

## Notes & Blockers Log

| Date | Task | Note |
|------|------|------|
| | | |
