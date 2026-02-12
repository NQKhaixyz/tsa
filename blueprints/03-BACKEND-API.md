# 03 - BACKEND API IMPLEMENTATION

> **Ref**: IDEA.MD Section 3
> **Framework**: Spring Boot 3.2.x
> **API Style**: RESTful, JSON
> **Base Path**: `/api/v1`
> **Auth**: JWT Bearer Token (see `04-AUTH-SECURITY.md`)

---

## API Response Wrapper

All API responses use a consistent wrapper:

**File**: `src/main/java/com/tsamaster/modules/common/dto/ApiResponse.java`

```java
package com.tsamaster.modules.common.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.*;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiResponse<T> {
    private boolean success;
    private String message;
    private T data;
    private Object errors;

    public static <T> ApiResponse<T> ok(T data) {
        return ApiResponse.<T>builder().success(true).data(data).build();
    }

    public static <T> ApiResponse<T> ok(String message, T data) {
        return ApiResponse.<T>builder().success(true).message(message).data(data).build();
    }

    public static <T> ApiResponse<T> error(String message) {
        return ApiResponse.<T>builder().success(false).message(message).build();
    }

    public static <T> ApiResponse<T> error(String message, Object errors) {
        return ApiResponse.<T>builder().success(false).message(message).errors(errors).build();
    }
}
```

**File**: `src/main/java/com/tsamaster/modules/common/dto/PageResponse.java`

```java
package com.tsamaster.modules.common.dto;

import lombok.*;
import org.springframework.data.domain.Page;
import java.util.List;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class PageResponse<T> {
    private List<T> content;
    private int page;
    private int size;
    private long totalElements;
    private int totalPages;
    private boolean last;

    public static <T> PageResponse<T> from(Page<T> page) {
        return PageResponse.<T>builder()
            .content(page.getContent())
            .page(page.getNumber())
            .size(page.getSize())
            .totalElements(page.getTotalElements())
            .totalPages(page.getTotalPages())
            .last(page.isLast())
            .build();
    }
}
```

---

## Section 1: Auth & User APIs

### 1.1 POST `/api/v1/auth/register`
**Access**: Public
**Request Body**:
```json
{
  "username": "khai123",
  "email": "khai@example.com",
  "password": "SecurePass123!",
  "fullName": "Nguyen Khai"
}
```
**Response** (201 Created):
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "id": 1,
    "username": "khai123",
    "email": "khai@example.com"
  }
}
```
**Validation Rules**:
- `username`: 3-50 chars, alphanumeric + underscore
- `email`: valid email format, unique
- `password`: min 8 chars, at least 1 uppercase, 1 digit

**Service Logic**:
1. Check if username or email already exists -> throw `BusinessException` if duplicate.
2. Hash password with `BCryptPasswordEncoder`.
3. Create `User` entity with role=USER, subscriptionType=FREE, balance=0.
4. Save and return.

---

### 1.2 POST `/api/v1/auth/login`
**Access**: Public
**Request Body**:
```json
{
  "usernameOrEmail": "khai123",
  "password": "SecurePass123!"
}
```
**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGci...",
    "tokenType": "Bearer",
    "expiresIn": 86400,
    "user": {
      "id": 1,
      "username": "khai123",
      "email": "khai@example.com",
      "role": "USER",
      "subscriptionType": "FREE"
    }
  }
}
```
**Service Logic**:
1. Find user by username OR email.
2. Verify password with BCrypt.
3. Generate JWT token containing `userId`, `role`.
4. Return token + user info.

---

### 1.3 GET `/api/v1/user/profile`
**Access**: Authenticated (JWT)
**Response**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "username": "khai123",
    "email": "khai@example.com",
    "fullName": "Nguyen Khai",
    "role": "USER",
    "subscriptionType": "FREE",
    "balance": 50000.00,
    "totalExamsTaken": 15,
    "createdAt": "2026-01-15T10:30:00"
  }
}
```
**Service Logic**:
1. Extract userId from JWT SecurityContext.
2. Fetch user from DB.
3. Count total completed sessions.
4. Map to DTO and return.

---

### 1.4 PUT `/api/v1/user/profile`
**Access**: Authenticated
**Request Body**:
```json
{
  "fullName": "Nguyen Anh Khai",
  "email": "newemail@example.com"
}
```
**Service Logic**: Update only non-null fields. Validate email uniqueness if changed.

---

## Section 2: Question Management APIs (Admin)

### 2.1 POST `/api/v1/admin/questions`
**Access**: ADMIN only
**Request Body**:
```json
{
  "content": "Tìm giá trị lớn nhất của hàm số $f(x) = x^3 - 3x + 2$",
  "type": "MCQ",
  "difficultyLevel": 3,
  "options": ["4", "2", "0", "-2"],
  "correctAnswer": "A",
  "explanation": "Tính $f'(x) = 3x^2 - 3 = 0 \\Rightarrow x = \\pm 1$. So sánh $f(-1) = 4$, $f(1) = 0$. Vậy max = 4.",
  "topicId": 5
}
```
**Response** (201 Created):
```json
{
  "success": true,
  "data": {
    "id": 42,
    "content": "...",
    "type": "MCQ",
    "difficultyLevel": 3,
    "topicName": "Ham so",
    "createdAt": "2026-01-15T12:00:00"
  }
}
```

### 2.2 GET `/api/v1/admin/questions`
**Access**: ADMIN only
**Query Params**: `?page=0&size=20&topicId=5&type=MCQ&difficulty=3`
**Response**: `PageResponse<QuestionResponse>`

### 2.3 GET `/api/v1/admin/questions/{id}`
**Access**: ADMIN only

### 2.4 PUT `/api/v1/admin/questions/{id}`
**Access**: ADMIN only

### 2.5 DELETE `/api/v1/admin/questions/{id}`
**Access**: ADMIN only
**Logic**: Soft delete or check if question is used in any published exam before deleting.

---

## Section 3: Exam Management APIs

### 3.1 GET `/api/v1/exams` (Public listing)
**Access**: Authenticated
**Query Params**: `?page=0&size=10&type=TSA&free=true`
**Response**:
```json
{
  "success": true,
  "data": {
    "content": [
      {
        "id": 1,
        "title": "TSA Mock Test 2026 - De 1",
        "description": "De thi thu TSA...",
        "duration": 90,
        "totalQuestions": 50,
        "examType": "TSA",
        "price": 0.00,
        "isFree": true,
        "attemptCount": 1250
      }
    ],
    "page": 0,
    "size": 10,
    "totalElements": 25,
    "totalPages": 3
  }
}
```
**Logic**:
- Only return exams with status=PUBLISHED.
- For FREE users: show all but mark premium exams as locked.
- Include `attemptCount` (count of completed sessions for this exam).

### 3.2 GET `/api/v1/exams/{id}` (Detail)
**Access**: Authenticated
**Response**: Exam detail with metadata (NO question content yet).

### 3.3 POST `/api/v1/admin/exams` (Create)
**Access**: ADMIN only
**Request Body**:
```json
{
  "title": "TSA Mock Test 2026 - De 1",
  "description": "50 cau hoi...",
  "duration": 90,
  "examType": "TSA",
  "price": 0.00,
  "questionIds": [1, 5, 12, 23, 45]
}
```
**Logic**:
1. Create Exam entity with status=DRAFT.
2. Create ExamQuestion entries with sequential orderIndex.
3. Set totalQuestions = questionIds.size().

### 3.4 PUT `/api/v1/admin/exams/{id}` (Update)
**Access**: ADMIN only

### 3.5 PATCH `/api/v1/admin/exams/{id}/publish`
**Access**: ADMIN only
**Logic**: Change status from DRAFT to PUBLISHED. Validate exam has at least 1 question.

### 3.6 DELETE `/api/v1/admin/exams/{id}`
**Access**: ADMIN only
**Logic**: Only allow deletion of DRAFT exams. PUBLISHED exams should be ARCHIVED instead.

---

## Section 4: Exam Session APIs (see `05-EXAM-ENGINE.md` for detailed logic)

### 4.1 POST `/api/v1/exams/{examId}/start`
**Access**: Authenticated
**Response**: See `05-EXAM-ENGINE.md` Section 3.

### 4.2 POST `/api/v1/sessions/{sessionId}/answer`
**Access**: Authenticated (session owner only)
**Request Body**:
```json
{
  "questionId": 42,
  "answer": "A",
  "timeSpentSec": 45
}
```
**Response**: `{ "success": true, "message": "Answer saved" }`

### 4.3 POST `/api/v1/sessions/{sessionId}/finish`
**Access**: Authenticated (session owner only)
**Response**: See `05-EXAM-ENGINE.md` Section 5.

### 4.4 GET `/api/v1/sessions/{sessionId}/review`
**Access**: Authenticated (session owner only, COMPLETED sessions only)
**Response**: All questions with correct answers, user answers, explanations, and per-question time.

---

## Section 5: Subject & Topic APIs

### 5.1 GET `/api/v1/subjects`
**Access**: Public
**Response**: List of all subjects with their topics.

### 5.2 POST `/api/v1/admin/subjects`
**Access**: ADMIN only

### 5.3 POST `/api/v1/admin/topics`
**Access**: ADMIN only

---

## Section 6: Global Exception Handler

**File**: `src/main/java/com/tsamaster/modules/common/exception/GlobalExceptionHandler.java`

```java
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ApiResponse<?> handleNotFound(ResourceNotFoundException ex) {
        return ApiResponse.error(ex.getMessage());
    }

    @ExceptionHandler(BusinessException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ApiResponse<?> handleBusiness(BusinessException ex) {
        return ApiResponse.error(ex.getMessage());
    }

    @ExceptionHandler(AccessDeniedException.class)
    @ResponseStatus(HttpStatus.FORBIDDEN)
    public ApiResponse<?> handleAccessDenied(AccessDeniedException ex) {
        return ApiResponse.error("Access denied");
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ApiResponse<?> handleValidation(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getFieldErrors().forEach(e ->
            errors.put(e.getField(), e.getDefaultMessage())
        );
        return ApiResponse.error("Validation failed", errors);
    }

    @ExceptionHandler(Exception.class)
    @ResponseStatus(HttpStatus.INTERNAL_SERVER_ERROR)
    public ApiResponse<?> handleGeneral(Exception ex) {
        log.error("Unexpected error", ex);
        return ApiResponse.error("Internal server error");
    }
}
```

---

## Section 7: Agent Implementation Steps

1. Create `ApiResponse.java` and `PageResponse.java` in `common/dto/`.
2. Create exception classes: `ResourceNotFoundException`, `BusinessException`.
3. Create `GlobalExceptionHandler.java`.
4. Implement Auth module: `AuthController`, `AuthService`, DTOs (see `04-AUTH-SECURITY.md`).
5. Implement User module: `UserController`, `UserService`, DTOs, `UserMapper`.
6. Implement Question module (Admin): Controller, Service, DTOs, Mapper.
7. Implement Exam module: Public controller + Admin controller, Service, DTOs, Mapper.
8. Implement Subject/Topic endpoints.
9. Test each endpoint with Swagger UI at `http://localhost:8080/swagger-ui.html`.
10. Write unit tests for each service class.
