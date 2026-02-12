# 02 - DATABASE SCHEMA & MIGRATIONS

> **Ref**: IDEA.MD Section 2
> **Database**: PostgreSQL 16.x
> **ORM**: Spring Data JPA (Hibernate 6)
> **Migrations**: Flyway

---

## Section 1: Entity Relationship Diagram

```
┌──────────┐     ┌───────────┐     ┌──────────┐
│  Users   │     │ Subjects  │     │  Topics  │
│──────────│     │───────────│     │──────────│
│ id (PK)  │     │ id (PK)   │     │ id (PK)  │
│ username │     │ name      │     │ name     │
│ email    │     │ code      │     │ code     │
│ password │     │ desc      │     │ subject_id│──▶ Subjects
│ role     │     └───────────┘     └──────────┘
│ sub_type │                            │
│ balance  │                            │
└──────────┘                            │
     │                                  │
     │         ┌────────────┐           │
     │         │ Questions  │           │
     │         │────────────│           │
     │         │ id (PK)    │           │
     │         │ content    │◀──────────┘
     │         │ type       │
     │         │ difficulty │
     │         │ options    │ (JSONB)
     │         │ correct_ans│
     │         │ explanation│
     │         │ topic_id   │
     │         └────────────┘
     │              │
     │    ┌─────────┴──────────┐
     │    │                    │
     │    ▼                    ▼
     │  ┌──────────────┐  ┌──────────────┐
     │  │    Exams      │  │Exam_Questions│
     │  │──────────────│  │──────────────│
     │  │ id (PK)      │  │ exam_id (FK) │
     │  │ title        │  │ question_id  │
     │  │ duration     │  │ order_index  │
     │  │ status       │  └──────────────┘
     │  │ price        │
     │  │ exam_type    │
     │  └──────────────┘
     │         │
     ▼         ▼
┌─────────────────────┐    ┌──────────────────┐
│   Test_Sessions     │    │     Answers      │
│─────────────────────│    │──────────────────│
│ id (PK)             │    │ id (PK)          │
│ user_id (FK)        │    │ session_id (FK)  │
│ exam_id (FK)        │    │ question_id (FK) │
│ start_time          │    │ user_answer      │
│ end_time            │    │ is_correct       │
│ score               │    │ time_spent_sec   │
│ status              │    └──────────────────┘
└─────────────────────┘

┌──────────────────┐
│  Transactions    │
│──────────────────│
│ id (PK)          │
│ user_id (FK)     │
│ amount           │
│ type             │
│ status           │
│ reference_code   │
│ description      │
└──────────────────┘
```

---

## Section 2: Entity Definitions (Java Code)

### 2.1 BaseEntity.java
**File**: `src/main/java/com/tsamaster/modules/common/entity/BaseEntity.java`

```java
package com.tsamaster.modules.common.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@MappedSuperclass
@Getter
@Setter
public abstract class BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
```

### 2.2 User.java
**File**: `src/main/java/com/tsamaster/modules/user/entity/User.java`

```java
package com.tsamaster.modules.user.entity;

import com.tsamaster.modules.common.entity.BaseEntity;
import com.tsamaster.modules.common.enums.Role;
import com.tsamaster.modules.common.enums.SubscriptionType;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "users", uniqueConstraints = {
    @UniqueConstraint(columnNames = "username"),
    @UniqueConstraint(columnNames = "email")
})
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class User extends BaseEntity {

    @Column(nullable = false, length = 50)
    private String username;

    @Column(nullable = false, length = 100)
    private String email;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Column(name = "full_name", length = 100)
    private String fullName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Role role = Role.USER;

    @Enumerated(EnumType.STRING)
    @Column(name = "subscription_type", nullable = false, length = 20)
    private SubscriptionType subscriptionType = SubscriptionType.FREE;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal balance = BigDecimal.ZERO;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;
}
```

### 2.3 Subject.java
**File**: `src/main/java/com/tsamaster/modules/common/entity/Subject.java`

```java
package com.tsamaster.modules.common.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "subjects")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Subject extends BaseEntity {

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, unique = true, length = 20)
    private String code;  // e.g., "MATH", "READING", "SCIENCE"

    @Column(length = 500)
    private String description;
}
```

### 2.4 Topic.java
**File**: `src/main/java/com/tsamaster/modules/common/entity/Topic.java`

```java
package com.tsamaster.modules.common.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "topics")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Topic extends BaseEntity {

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, unique = true, length = 30)
    private String code;  // e.g., "FUNC", "INDUCTION", "AC_CIRCUIT"

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "subject_id", nullable = false)
    private Subject subject;

    @Column(length = 500)
    private String description;
}
```

### 2.5 Question.java
**File**: `src/main/java/com/tsamaster/modules/question/entity/Question.java`

```java
package com.tsamaster.modules.question.entity;

import com.tsamaster.modules.common.entity.BaseEntity;
import com.tsamaster.modules.common.entity.Topic;
import com.tsamaster.modules.common.enums.QuestionType;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.util.List;

@Entity
@Table(name = "questions")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Question extends BaseEntity {

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;  // HTML/Markdown/LaTeX

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private QuestionType type;  // MCQ, FILL_IN_BLANK, DRAG_DROP

    @Column(name = "difficulty_level", nullable = false)
    private Integer difficultyLevel;  // 1-5 scale, used for IRT later

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private List<String> options;  // ["Option A", "Option B", "Option C", "Option D"]

    @Column(name = "correct_answer", nullable = false)
    private String correctAnswer;  // "A", "B", "C", "D" or text for fill-in

    @Column(columnDefinition = "TEXT")
    private String explanation;  // Detailed solution (shown in review only)

    @Column(name = "image_url")
    private String imageUrl;  // Optional image for the question

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "topic_id", nullable = false)
    private Topic topic;
}
```

### 2.6 Exam.java
**File**: `src/main/java/com/tsamaster/modules/exam/entity/Exam.java`

```java
package com.tsamaster.modules.exam.entity;

import com.tsamaster.modules.common.entity.BaseEntity;
import com.tsamaster.modules.common.enums.ExamStatus;
import com.tsamaster.modules.common.enums.ExamType;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "exams")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Exam extends BaseEntity {

    @Column(nullable = false, length = 200)
    private String title;

    @Column(length = 1000)
    private String description;

    @Column(nullable = false)
    private Integer duration;  // in minutes

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ExamStatus status = ExamStatus.DRAFT;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price = BigDecimal.ZERO;  // 0 = free

    @Enumerated(EnumType.STRING)
    @Column(name = "exam_type", nullable = false, length = 10)
    private ExamType examType;  // TSA, HSA

    @Column(name = "total_questions")
    private Integer totalQuestions;

    @OneToMany(mappedBy = "exam", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("orderIndex ASC")
    @Builder.Default
    private List<ExamQuestion> examQuestions = new ArrayList<>();
}
```

### 2.7 ExamQuestion.java
**File**: `src/main/java/com/tsamaster/modules/exam/entity/ExamQuestion.java`

```java
package com.tsamaster.modules.exam.entity;

import com.tsamaster.modules.question.entity.Question;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "exam_questions")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class ExamQuestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "exam_id", nullable = false)
    private Exam exam;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "question_id", nullable = false)
    private Question question;

    @Column(name = "order_index", nullable = false)
    private Integer orderIndex;
}
```

### 2.8 TestSession.java
**File**: `src/main/java/com/tsamaster/modules/session/entity/TestSession.java`

```java
package com.tsamaster.modules.session.entity;

import com.tsamaster.modules.common.entity.BaseEntity;
import com.tsamaster.modules.common.enums.SessionStatus;
import com.tsamaster.modules.exam.entity.Exam;
import com.tsamaster.modules.user.entity.User;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "test_sessions")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class TestSession extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "exam_id", nullable = false)
    private Exam exam;

    @Column(name = "start_time", nullable = false)
    private LocalDateTime startTime;

    @Column(name = "end_time")
    private LocalDateTime endTime;

    @Column(precision = 5, scale = 2)
    private BigDecimal score;

    @Column(name = "correct_count")
    private Integer correctCount;

    @Column(name = "total_count")
    private Integer totalCount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private SessionStatus status = SessionStatus.ONGOING;

    @OneToMany(mappedBy = "session", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<Answer> answers = new ArrayList<>();
}
```

### 2.9 Answer.java
**File**: `src/main/java/com/tsamaster/modules/session/entity/Answer.java`

```java
package com.tsamaster.modules.session.entity;

import com.tsamaster.modules.common.entity.BaseEntity;
import com.tsamaster.modules.question.entity.Question;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "answers", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"session_id", "question_id"})
})
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Answer extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_id", nullable = false)
    private TestSession session;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "question_id", nullable = false)
    private Question question;

    @Column(name = "user_answer")
    private String userAnswer;

    @Column(name = "is_correct")
    private Boolean isCorrect;

    @Column(name = "time_spent_sec")
    private Integer timeSpentSec;  // Time spent on this question in seconds
}
```

### 2.10 Transaction.java
**File**: `src/main/java/com/tsamaster/modules/payment/entity/Transaction.java`

```java
package com.tsamaster.modules.payment.entity;

import com.tsamaster.modules.common.entity.BaseEntity;
import com.tsamaster.modules.user.entity.User;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "transactions")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Transaction extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    @Column(nullable = false, length = 20)
    private String type;  // "DEPOSIT", "PURCHASE", "SUBSCRIPTION"

    @Column(nullable = false, length = 20)
    private String status;  // "PENDING", "COMPLETED", "FAILED"

    @Column(name = "reference_code", unique = true, length = 100)
    private String referenceCode;  // Payment gateway reference

    @Column(length = 500)
    private String description;

    @Column(name = "payment_method", length = 30)
    private String paymentMethod;  // "MOMO", "VNPAY", "BANK_TRANSFER"
}
```

---

## Section 3: Enum Definitions

**File**: `src/main/java/com/tsamaster/modules/common/enums/`

```java
// Role.java
public enum Role { ADMIN, USER }

// SubscriptionType.java
public enum SubscriptionType { FREE, PREMIUM }

// QuestionType.java
public enum QuestionType { MCQ, FILL_IN_BLANK, DRAG_DROP }

// ExamStatus.java
public enum ExamStatus { DRAFT, PUBLISHED, ARCHIVED }

// ExamType.java
public enum ExamType { TSA, HSA }

// SessionStatus.java
public enum SessionStatus { ONGOING, COMPLETED, EXPIRED }
```

---

## Section 4: Flyway Migrations

Create these files in `src/main/resources/db/migration/`:

### V1__create_users_table.sql

```sql
CREATE TABLE users (
    id              BIGSERIAL PRIMARY KEY,
    username        VARCHAR(50)  NOT NULL UNIQUE,
    email           VARCHAR(100) NOT NULL UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    full_name       VARCHAR(100),
    role            VARCHAR(20)  NOT NULL DEFAULT 'USER',
    subscription_type VARCHAR(20) NOT NULL DEFAULT 'FREE',
    balance         DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
```

### V2__create_subjects_topics.sql

```sql
CREATE TABLE subjects (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    code        VARCHAR(20)  NOT NULL UNIQUE,
    description VARCHAR(500),
    created_at  TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMP
);

CREATE TABLE topics (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    code        VARCHAR(30)  NOT NULL UNIQUE,
    subject_id  BIGINT NOT NULL REFERENCES subjects(id),
    description VARCHAR(500),
    created_at  TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMP
);

CREATE INDEX idx_topics_subject ON topics(subject_id);
```

### V3__create_questions.sql

```sql
CREATE TABLE questions (
    id               BIGSERIAL PRIMARY KEY,
    content          TEXT NOT NULL,
    type             VARCHAR(20) NOT NULL,  -- MCQ, FILL_IN_BLANK, DRAG_DROP
    difficulty_level INTEGER NOT NULL CHECK (difficulty_level BETWEEN 1 AND 5),
    options          JSONB,  -- ["A", "B", "C", "D"]
    correct_answer   VARCHAR(255) NOT NULL,
    explanation      TEXT,
    image_url        VARCHAR(500),
    topic_id         BIGINT NOT NULL REFERENCES topics(id),
    created_at       TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMP
);

CREATE INDEX idx_questions_topic ON questions(topic_id);
CREATE INDEX idx_questions_type ON questions(type);
CREATE INDEX idx_questions_difficulty ON questions(difficulty_level);
```

### V4__create_exams.sql

```sql
CREATE TABLE exams (
    id              BIGSERIAL PRIMARY KEY,
    title           VARCHAR(200) NOT NULL,
    description     VARCHAR(1000),
    duration        INTEGER NOT NULL,  -- minutes
    status          VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    price           DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    exam_type       VARCHAR(10) NOT NULL,  -- TSA, HSA
    total_questions INTEGER,
    created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP
);

CREATE TABLE exam_questions (
    id            BIGSERIAL PRIMARY KEY,
    exam_id       BIGINT NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
    question_id   BIGINT NOT NULL REFERENCES questions(id),
    order_index   INTEGER NOT NULL,
    UNIQUE(exam_id, question_id),
    UNIQUE(exam_id, order_index)
);

CREATE INDEX idx_exam_questions_exam ON exam_questions(exam_id);
CREATE INDEX idx_exams_status ON exams(status);
CREATE INDEX idx_exams_type ON exams(exam_type);
```

### V5__create_sessions_answers.sql

```sql
CREATE TABLE test_sessions (
    id            BIGSERIAL PRIMARY KEY,
    user_id       BIGINT NOT NULL REFERENCES users(id),
    exam_id       BIGINT NOT NULL REFERENCES exams(id),
    start_time    TIMESTAMP NOT NULL,
    end_time      TIMESTAMP,
    score         DECIMAL(5,2),
    correct_count INTEGER,
    total_count   INTEGER,
    status        VARCHAR(20) NOT NULL DEFAULT 'ONGOING',
    created_at    TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMP
);

CREATE TABLE answers (
    id             BIGSERIAL PRIMARY KEY,
    session_id     BIGINT NOT NULL REFERENCES test_sessions(id) ON DELETE CASCADE,
    question_id    BIGINT NOT NULL REFERENCES questions(id),
    user_answer    VARCHAR(255),
    is_correct     BOOLEAN,
    time_spent_sec INTEGER,
    created_at     TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at     TIMESTAMP,
    UNIQUE(session_id, question_id)
);

CREATE INDEX idx_sessions_user ON test_sessions(user_id);
CREATE INDEX idx_sessions_exam ON test_sessions(exam_id);
CREATE INDEX idx_sessions_status ON test_sessions(status);
CREATE INDEX idx_answers_session ON answers(session_id);
CREATE INDEX idx_answers_question ON answers(question_id);
CREATE INDEX idx_answers_correct ON answers(is_correct);
```

### V6__create_transactions.sql

```sql
CREATE TABLE transactions (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT NOT NULL REFERENCES users(id),
    amount          DECIMAL(12,2) NOT NULL,
    type            VARCHAR(20) NOT NULL,
    status          VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    reference_code  VARCHAR(100) UNIQUE,
    description     VARCHAR(500),
    payment_method  VARCHAR(30),
    created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP
);

CREATE INDEX idx_transactions_user ON transactions(user_id);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_ref ON transactions(reference_code);
```

---

## Section 5: Repository Interfaces

### UserRepository.java
```java
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
    Optional<User> findByEmail(String email);
    boolean existsByUsername(String username);
    boolean existsByEmail(String email);
}
```

### QuestionRepository.java
```java
public interface QuestionRepository extends JpaRepository<Question, Long> {
    Page<Question> findByTopicId(Long topicId, Pageable pageable);
    List<Question> findByTopicIdIn(List<Long> topicIds);
    long countByTopicId(Long topicId);
}
```

### ExamRepository.java
```java
public interface ExamRepository extends JpaRepository<Exam, Long> {
    Page<Exam> findByStatus(ExamStatus status, Pageable pageable);
    Page<Exam> findByStatusAndExamType(ExamStatus status, ExamType examType, Pageable pageable);
    Page<Exam> findByStatusAndPrice(ExamStatus status, BigDecimal price, Pageable pageable);
}
```

### TestSessionRepository.java
```java
public interface TestSessionRepository extends JpaRepository<TestSession, Long> {
    List<TestSession> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<TestSession> findByUserIdAndExamIdAndStatus(Long userId, Long examId, SessionStatus status);
    long countByUserIdAndStatus(Long userId, SessionStatus status);
}
```

### AnswerRepository.java
```java
public interface AnswerRepository extends JpaRepository<Answer, Long> {
    List<Answer> findBySessionId(Long sessionId);
    Optional<Answer> findBySessionIdAndQuestionId(Long sessionId, Long questionId);

    // For analytics: group by topic
    @Query("""
        SELECT t.name as topicName, 
               COUNT(a) as totalCount,
               SUM(CASE WHEN a.isCorrect = true THEN 1 ELSE 0 END) as correctCount
        FROM Answer a
        JOIN a.question q
        JOIN q.topic t
        WHERE a.session.user.id = :userId
        GROUP BY t.name
    """)
    List<TopicScoreProjection> findTopicScoresByUserId(@Param("userId") Long userId);
}
```

---

## Section 6: Agent Implementation Steps

1. Create all enum files in `common/enums/`.
2. Create `BaseEntity.java`.
3. Create all entity classes exactly as specified above.
4. Create all Flyway migration SQL files.
5. Create all repository interfaces.
6. Run `./mvnw clean compile` to verify compilation.
7. Start PostgreSQL and run `./mvnw spring-boot:run` to verify migrations execute.
8. Verify all tables created with: `\dt` in psql.
