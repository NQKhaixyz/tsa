# 10 - CODE CONVENTIONS & PROJECT STANDARDS

> **Purpose**: Ensures consistent code quality across all modules.
> **Audience**: LLM coding agents and human developers.

---

## Section 1: Java / Spring Boot Conventions

### 1.1 Naming Conventions

| Element | Convention | Example |
|---------|-----------|---------|
| Package | lowercase, dot-separated | `com.tsamaster.modules.exam` |
| Class | PascalCase | `ExamService`, `UserController` |
| Interface | PascalCase (no I-prefix) | `UserRepository` |
| Method | camelCase, verb-first | `findByEmail()`, `startExam()` |
| Variable | camelCase | `userId`, `examTitle` |
| Constant | UPPER_SNAKE_CASE | `MAX_RETRY_COUNT` |
| Enum value | UPPER_SNAKE_CASE | `FILL_IN_BLANK` |
| DB table | snake_case, plural | `test_sessions`, `exam_questions` |
| DB column | snake_case | `created_at`, `is_correct` |
| REST endpoint | kebab-case (lowercase) | `/api/v1/exams/{id}/start` |
| DTO class | PascalCase + suffix | `LoginRequest`, `ExamDetailResponse` |

### 1.2 Module Structure (per module)

```
modules/{module_name}/
├── controller/     # REST controllers only (thin, delegates to service)
├── service/        # Business logic (transactional)
├── repository/     # JPA repositories (data access only)
├── entity/         # JPA entities (DB mapping)
├── dto/            # Request/Response objects
├── mapper/         # Entity <-> DTO mapping (MapStruct)
└── (security/)     # Module-specific security (auth module only)
```

### 1.3 Controller Rules

```java
// GOOD: Controller delegates everything to service
@PostMapping("/exams/{examId}/start")
public ApiResponse<StartExamResponse> startExam(@PathVariable Long examId) {
    Long userId = SecurityUtils.getCurrentUserId();
    return ApiResponse.ok(sessionService.startExam(userId, examId));
}

// BAD: Business logic in controller
@PostMapping("/exams/{examId}/start")
public ApiResponse<StartExamResponse> startExam(@PathVariable Long examId) {
    Exam exam = examRepository.findById(examId).orElseThrow();  // NO!
    if (exam.getStatus() != ExamStatus.PUBLISHED) { ... }        // NO!
}
```

### 1.4 Service Rules

- All public methods that modify data: annotate with `@Transactional`.
- Read-only methods: `@Transactional(readOnly = true)`.
- Throw specific exceptions (`ResourceNotFoundException`, `BusinessException`), never generic `RuntimeException`.
- Log important operations at INFO level, errors at ERROR level.

### 1.5 Entity Rules

- All entities extend `BaseEntity` (except join tables like `ExamQuestion`).
- Use `FetchType.LAZY` for all `@ManyToOne` and `@OneToMany`.
- Never expose entities directly in API responses; always map to DTOs.
- Use `@Builder` for entity construction.

### 1.6 DTO Rules

- Request DTOs: use `@Valid` annotations (`@NotBlank`, `@Size`, `@Email`, etc.).
- Response DTOs: use `@Builder` pattern.
- Separate Request and Response DTOs (never reuse).
- Use `@JsonInclude(Include.NON_NULL)` on response DTOs.

---

## Section 2: TypeScript / Next.js Conventions

### 2.1 File Naming

| Element | Convention | Example |
|---------|-----------|---------|
| Component file | PascalCase.tsx | `ExamCard.tsx`, `RadarChart.tsx` |
| Page file | page.tsx (Next.js convention) | `app/exams/page.tsx` |
| Layout file | layout.tsx | `app/(main)/layout.tsx` |
| Hook file | camelCase with use prefix | `useCountdown.ts` |
| Store file | camelCase with Store suffix | `authStore.ts` |
| Type file | camelCase.ts | `exam.ts`, `analytics.ts` |
| Utility file | camelCase.ts | `utils.ts`, `api.ts` |

### 2.2 Component Structure

```typescript
// 1. Imports (external first, internal second)
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/authStore';

// 2. Types (or import from types/)
interface ExamCardProps {
  exam: ExamListItem;
  onStart: (id: number) => void;
}

// 3. Component (named export for components)
export function ExamCard({ exam, onStart }: ExamCardProps) {
  // hooks first
  const [loading, setLoading] = useState(false);

  // handlers
  const handleStart = async () => { ... };

  // render
  return (
    <div className="...">
      ...
    </div>
  );
}
```

### 2.3 State Management Rules

- **Zustand stores**: For global state (auth, current exam session).
- **React state**: For component-local state (form inputs, UI toggles).
- **Server state**: Use direct API calls (no React Query in MVP, add later if needed).
- Never store derived data in state; compute it.

### 2.4 API Call Pattern

```typescript
// Always use try/catch with loading state
const [loading, setLoading] = useState(false);
const [error, setError] = useState<string | null>(null);

const fetchData = async () => {
  setLoading(true);
  setError(null);
  try {
    const response = await api.get('/exams');
    return response.data.data;
  } catch (err: any) {
    setError(err.response?.data?.message || 'An error occurred');
  } finally {
    setLoading(false);
  }
};
```

---

## Section 3: Git Conventions

### 3.1 Commit Messages

Format: `type(scope): description`

| Type | Usage |
|------|-------|
| `feat` | New feature |
| `fix` | Bug fix |
| `refactor` | Code restructure (no behavior change) |
| `docs` | Documentation |
| `test` | Adding/fixing tests |
| `chore` | Build, CI, dependencies |
| `style` | Formatting (no logic change) |

Examples:
```
feat(exam): implement start exam flow with Redis session
fix(auth): handle expired JWT token gracefully
refactor(analytics): extract topic score calculation to separate method
chore(docker): add health checks to compose services
```

### 3.2 Branch Strategy

```
main          <- production-ready code
├── develop   <- integration branch
│   ├── feat/exam-engine
│   ├── feat/analytics
│   ├── fix/auth-token-expire
│   └── chore/docker-setup
```

### 3.3 .gitignore

```gitignore
# Java
target/
*.class
*.jar

# Node
node_modules/
.next/
out/

# Environment
.env
.env.local
.env.production

# IDE
.idea/
.vscode/
*.iml

# OS
.DS_Store
Thumbs.db

# Docker
docker-compose.override.yml
```

---

## Section 4: Error Handling Standards

### 4.1 Backend Error Codes

| HTTP Status | When to Use |
|-------------|-------------|
| 200 | Success |
| 201 | Resource created |
| 400 | Validation error, business rule violation |
| 401 | Not authenticated (no/invalid token) |
| 403 | Authenticated but insufficient permissions |
| 404 | Resource not found |
| 409 | Conflict (duplicate username/email) |
| 500 | Unexpected server error |

### 4.2 Error Response Format

```json
{
  "success": false,
  "message": "Human-readable error message",
  "errors": {
    "email": "Email is already registered",
    "password": "Password must be at least 8 characters"
  }
}
```

---

## Section 5: Testing Standards

### 5.1 Backend Tests

- **Unit tests**: For service layer logic. Mock repositories.
- **Naming**: `MethodName_Condition_ExpectedResult`
  ```java
  @Test
  void startExam_ExamNotPublished_ThrowsBusinessException() { ... }

  @Test
  void finishExam_AllCorrect_Returns100Score() { ... }
  ```
- **Required tests** (minimum):
  - `AuthServiceTest`: register, login, duplicate username
  - `TestSessionServiceTest`: start, submit, finish, time expiry
  - `AnalyticsServiceTest`: overview, weak topics, empty data

### 5.2 Frontend Tests

- Not required for MVP, but encouraged for:
  - Countdown timer logic
  - Score calculation display
  - Auth redirect logic

---

## Section 6: Security Checklist

- [ ] Passwords hashed with BCrypt (cost 12)
- [ ] JWT secret is at least 256 bits
- [ ] JWT tokens expire after 24 hours
- [ ] CORS restricted to specific origins
- [ ] SQL injection prevented (use parameterized JPA queries)
- [ ] XSS prevented (React auto-escapes, sanitize LaTeX input)
- [ ] Rate limiting on auth endpoints (Spring Boot Bucket4j or Nginx)
- [ ] Webhook endpoints verified by secret token
- [ ] .env file never committed to git
- [ ] Admin endpoints protected by role check
- [ ] Users can only access their own sessions/answers

---

## Section 7: Agent Quick Reference

When implementing any feature, follow this checklist:

1. **Create entity** (if new table needed) -> update Flyway migration
2. **Create repository** with necessary query methods
3. **Create DTOs** (Request + Response, separate classes)
4. **Create mapper** (MapStruct or manual)
5. **Create service** with business logic + `@Transactional`
6. **Create controller** (thin, delegates to service)
7. **Add validation** (`@Valid` on request DTOs)
8. **Add error handling** (throw specific exceptions)
9. **Write unit test** for service layer
10. **Test via Swagger** or curl
11. **Update tracker** (`00-TRACKER.md`)
