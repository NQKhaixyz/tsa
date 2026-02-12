# 05 - EXAM ENGINE

> **Ref**: IDEA.MD Section 4A
> **Core Feature**: Start exam, auto-save answers to Redis, finish & score, anti-cheat timer
> **Dependencies**: Redis 7.x, Spring Data Redis

---

## Section 1: Redis Configuration

**File**: `src/main/java/com/tsamaster/config/RedisConfig.java`

```java
package com.tsamaster.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.serializer.GenericJackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.StringRedisSerializer;

@Configuration
public class RedisConfig {

    @Bean
    public RedisTemplate<String, Object> redisTemplate(RedisConnectionFactory factory) {
        RedisTemplate<String, Object> template = new RedisTemplate<>();
        template.setConnectionFactory(factory);
        template.setKeySerializer(new StringRedisSerializer());
        template.setValueSerializer(new GenericJackson2JsonRedisSerializer());
        template.setHashKeySerializer(new StringRedisSerializer());
        template.setHashValueSerializer(new GenericJackson2JsonRedisSerializer());
        template.afterPropertiesSet();
        return template;
    }
}
```

---

## Section 2: Redis Key Design

```
Redis Key Structure:
────────────────────────────────────────────────────────
exam:session:{userId}:{sessionId}     -> Session metadata (Hash)
  Fields:
    - examId       (Long)
    - startTime    (ISO string)
    - endTime      (ISO string)   <- Server-calculated deadline
    - status       ("ONGOING")

exam:answers:{sessionId}              -> User's answers (Hash)
  Fields:
    - q:{questionId}  -> JSON { "answer": "A", "timeSpentSec": 45 }

TTL: Set to exam.duration + 30 minutes (grace period)
────────────────────────────────────────────────────────
```

---

## Section 3: Start Exam Flow

### API: `POST /api/v1/exams/{examId}/start`

**Request**: No body needed (examId from path, userId from JWT).

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "sessionId": 123,
    "examTitle": "TSA Mock Test 2026 - De 1",
    "duration": 90,
    "endTime": "2026-01-15T16:30:00",
    "totalQuestions": 50,
    "questions": [
      {
        "id": 42,
        "orderIndex": 1,
        "content": "Tìm giá trị lớn nhất...",
        "type": "MCQ",
        "options": ["4", "2", "0", "-2"],
        "imageUrl": null
      }
    ]
  }
}
```

**Service Logic** (step by step):

```java
@Transactional
public StartExamResponse startExam(Long userId, Long examId) {
    // 1. Validate exam exists and is PUBLISHED
    Exam exam = examRepository.findById(examId)
        .orElseThrow(() -> new ResourceNotFoundException("Exam not found"));
    if (exam.getStatus() != ExamStatus.PUBLISHED) {
        throw new BusinessException("Exam is not available");
    }

    // 2. Check if exam is premium and user has access
    User user = userRepository.findById(userId)
        .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    if (exam.getPrice().compareTo(BigDecimal.ZERO) > 0
            && user.getSubscriptionType() != SubscriptionType.PREMIUM) {
        throw new BusinessException("Premium subscription required");
    }

    // 3. Check if user already has an ONGOING session for this exam
    Optional<TestSession> existing = sessionRepository
        .findByUserIdAndExamIdAndStatus(userId, examId, SessionStatus.ONGOING);
    if (existing.isPresent()) {
        // Resume existing session instead of creating new one
        return buildResumeResponse(existing.get());
    }

    // 4. Create TestSession in PostgreSQL
    LocalDateTime now = LocalDateTime.now();
    LocalDateTime endTime = now.plusMinutes(exam.getDuration());

    TestSession session = TestSession.builder()
        .user(user)
        .exam(exam)
        .startTime(now)
        .endTime(endTime)
        .status(SessionStatus.ONGOING)
        .totalCount(exam.getTotalQuestions())
        .build();
    session = sessionRepository.save(session);

    // 5. Store session metadata in Redis (for fast access during exam)
    redisSessionService.createSession(userId, session.getId(), examId, now, endTime, exam.getDuration());

    // 6. Fetch questions (WITHOUT correct answers and explanations)
    List<ExamQuestion> examQuestions = exam.getExamQuestions();
    List<QuestionDto> questionDtos = examQuestions.stream()
        .map(eq -> QuestionDto.builder()
            .id(eq.getQuestion().getId())
            .orderIndex(eq.getOrderIndex())
            .content(eq.getQuestion().getContent())
            .type(eq.getQuestion().getType().name())
            .options(eq.getQuestion().getOptions())
            .imageUrl(eq.getQuestion().getImageUrl())
            // NOTE: DO NOT include correctAnswer or explanation
            .build())
        .toList();

    // 7. Build response
    return StartExamResponse.builder()
        .sessionId(session.getId())
        .examTitle(exam.getTitle())
        .duration(exam.getDuration())
        .endTime(endTime)
        .totalQuestions(exam.getTotalQuestions())
        .questions(questionDtos)
        .build();
}
```

---

## Section 4: Submit Answer (Auto-Save)

### API: `POST /api/v1/sessions/{sessionId}/answer`

**Request Body**:
```json
{
  "questionId": 42,
  "answer": "A",
  "timeSpentSec": 45
}
```

**Service Logic**:

```java
public void submitAnswer(Long userId, Long sessionId, SubmitAnswerRequest request) {
    // 1. Validate session belongs to user and is ONGOING
    String sessionKey = "exam:session:" + userId + ":" + sessionId;
    if (!redisTemplate.hasKey(sessionKey)) {
        throw new BusinessException("Session not found or expired");
    }

    String status = (String) redisTemplate.opsForHash().get(sessionKey, "status");
    if (!"ONGOING".equals(status)) {
        throw new BusinessException("Exam session is no longer active");
    }

    // 2. Check if time has expired (server-side validation)
    String endTimeStr = (String) redisTemplate.opsForHash().get(sessionKey, "endTime");
    LocalDateTime endTime = LocalDateTime.parse(endTimeStr);
    if (LocalDateTime.now().isAfter(endTime)) {
        throw new BusinessException("Time has expired");
    }

    // 3. Save answer to Redis (auto-save, fast)
    String answersKey = "exam:answers:" + sessionId;
    AnswerData answerData = new AnswerData(request.getAnswer(), request.getTimeSpentSec());
    redisTemplate.opsForHash().put(answersKey, "q:" + request.getQuestionId(),
        objectMapper.writeValueAsString(answerData));
}
```

**Important**: This endpoint is called frequently (every time user answers or changes an answer). Redis ensures it's fast and doesn't hit PostgreSQL on every keystroke.

---

## Section 5: Finish Exam & Scoring

### API: `POST /api/v1/sessions/{sessionId}/finish`

**Response**:
```json
{
  "success": true,
  "data": {
    "sessionId": 123,
    "score": 72.00,
    "correctCount": 36,
    "totalCount": 50,
    "timeTaken": "01:15:30",
    "topicBreakdown": [
      { "topicName": "Ham so", "correct": 8, "total": 10, "percentage": 80.0 },
      { "topicName": "Dien xoay chieu", "correct": 2, "total": 10, "percentage": 20.0 }
    ]
  }
}
```

**Service Logic**:

```java
@Transactional
public ExamResultResponse finishExam(Long userId, Long sessionId) {
    // 1. Validate session
    TestSession session = sessionRepository.findById(sessionId)
        .orElseThrow(() -> new ResourceNotFoundException("Session not found"));
    if (!session.getUser().getId().equals(userId)) {
        throw new BusinessException("Unauthorized");
    }
    if (session.getStatus() != SessionStatus.ONGOING) {
        throw new BusinessException("Session already completed");
    }

    // 2. Get all answers from Redis
    String answersKey = "exam:answers:" + sessionId;
    Map<Object, Object> redisAnswers = redisTemplate.opsForHash().entries(answersKey);

    // 3. Get all questions for this exam (with correct answers)
    List<ExamQuestion> examQuestions = session.getExam().getExamQuestions();
    Map<Long, Question> questionMap = examQuestions.stream()
        .collect(Collectors.toMap(
            eq -> eq.getQuestion().getId(),
            ExamQuestion::getQuestion
        ));

    // 4. Score each answer
    int correctCount = 0;
    List<Answer> answers = new ArrayList<>();

    for (Map.Entry<Object, Object> entry : redisAnswers.entrySet()) {
        String key = (String) entry.getKey();  // "q:42"
        Long questionId = Long.parseLong(key.substring(2));
        AnswerData answerData = objectMapper.readValue(
            (String) entry.getValue(), AnswerData.class
        );

        Question question = questionMap.get(questionId);
        if (question == null) continue;

        boolean isCorrect = question.getCorrectAnswer()
            .equalsIgnoreCase(answerData.getAnswer());
        if (isCorrect) correctCount++;

        Answer answer = Answer.builder()
            .session(session)
            .question(question)
            .userAnswer(answerData.getAnswer())
            .isCorrect(isCorrect)
            .timeSpentSec(answerData.getTimeSpentSec())
            .build();
        answers.add(answer);
    }

    // 5. Calculate score
    int totalCount = examQuestions.size();
    BigDecimal score = BigDecimal.valueOf(correctCount)
        .multiply(BigDecimal.valueOf(100))
        .divide(BigDecimal.valueOf(totalCount), 2, RoundingMode.HALF_UP);

    // 6. Update session in PostgreSQL
    session.setStatus(SessionStatus.COMPLETED);
    session.setEndTime(LocalDateTime.now());
    session.setScore(score);
    session.setCorrectCount(correctCount);
    session.setTotalCount(totalCount);
    session.setAnswers(answers);
    sessionRepository.save(session);

    // 7. Clean up Redis
    String sessionKey = "exam:session:" + userId + ":" + sessionId;
    redisTemplate.delete(List.of(sessionKey, answersKey));

    // 8. Build topic breakdown
    List<TopicBreakdown> breakdown = buildTopicBreakdown(answers);

    // 9. Return result
    return ExamResultResponse.builder()
        .sessionId(sessionId)
        .score(score)
        .correctCount(correctCount)
        .totalCount(totalCount)
        .timeTaken(calculateTimeTaken(session.getStartTime(), session.getEndTime()))
        .topicBreakdown(breakdown)
        .build();
}

private List<TopicBreakdown> buildTopicBreakdown(List<Answer> answers) {
    return answers.stream()
        .collect(Collectors.groupingBy(
            a -> a.getQuestion().getTopic().getName()
        ))
        .entrySet().stream()
        .map(e -> {
            long correct = e.getValue().stream().filter(Answer::getIsCorrect).count();
            int total = e.getValue().size();
            double pct = (double) correct / total * 100;
            return new TopicBreakdown(e.getKey(), (int) correct, total, pct);
        })
        .sorted(Comparator.comparingDouble(TopicBreakdown::getPercentage))
        .toList();
}
```

---

## Section 6: Anti-Cheat Time Validation

**Principle**: The server is the **Source of Truth** for time. The client countdown is purely cosmetic.

### Implementation Rules:

1. **On start**: Server calculates `endTime = now() + exam.duration` and stores in Redis AND PostgreSQL.
2. **On answer submit**: Server checks `LocalDateTime.now().isAfter(endTime)`. If expired, reject the answer.
3. **On finish**: Server validates:
   - `finishTime <= endTime + 30sec` (small grace for network latency)
   - If `finishTime > endTime + 30sec`, auto-expire the session and score only submitted answers.
4. **Auto-expiration**: A scheduled task runs every 5 minutes to find ONGOING sessions past their endTime and auto-finish them.

### Scheduled Auto-Expiration

```java
@Component
@RequiredArgsConstructor
public class SessionExpirationScheduler {

    private final TestSessionRepository sessionRepository;
    private final TestSessionService sessionService;

    @Scheduled(fixedRate = 300000)  // Every 5 minutes
    public void expireOverdueSessions() {
        List<TestSession> overdueSessions = sessionRepository
            .findByStatusAndEndTimeBefore(SessionStatus.ONGOING, LocalDateTime.now());

        for (TestSession session : overdueSessions) {
            try {
                sessionService.finishExam(session.getUser().getId(), session.getId());
                log.info("Auto-expired session {} for user {}", 
                    session.getId(), session.getUser().getId());
            } catch (Exception e) {
                log.error("Failed to auto-expire session {}", session.getId(), e);
            }
        }
    }
}
```

---

## Section 7: Redis Session Service

**File**: `src/main/java/com/tsamaster/modules/session/service/RedisSessionService.java`

```java
@Service
@RequiredArgsConstructor
public class RedisSessionService {

    private final RedisTemplate<String, Object> redisTemplate;

    private static final String SESSION_PREFIX = "exam:session:";
    private static final String ANSWERS_PREFIX = "exam:answers:";

    public void createSession(Long userId, Long sessionId, Long examId,
                               LocalDateTime startTime, LocalDateTime endTime,
                               int durationMinutes) {
        String key = SESSION_PREFIX + userId + ":" + sessionId;
        Map<String, String> sessionData = Map.of(
            "examId", examId.toString(),
            "startTime", startTime.toString(),
            "endTime", endTime.toString(),
            "status", "ONGOING"
        );
        redisTemplate.opsForHash().putAll(key, sessionData);
        redisTemplate.expire(key, Duration.ofMinutes(durationMinutes + 30));

        // Pre-create answers hash with same TTL
        String answersKey = ANSWERS_PREFIX + sessionId;
        redisTemplate.expire(answersKey, Duration.ofMinutes(durationMinutes + 30));
    }

    public boolean isSessionActive(Long userId, Long sessionId) {
        String key = SESSION_PREFIX + userId + ":" + sessionId;
        return Boolean.TRUE.equals(redisTemplate.hasKey(key));
    }

    public LocalDateTime getEndTime(Long userId, Long sessionId) {
        String key = SESSION_PREFIX + userId + ":" + sessionId;
        String endTimeStr = (String) redisTemplate.opsForHash().get(key, "endTime");
        return endTimeStr != null ? LocalDateTime.parse(endTimeStr) : null;
    }

    public void saveAnswer(Long sessionId, Long questionId, String answer, Integer timeSpentSec) {
        String key = ANSWERS_PREFIX + sessionId;
        String value = String.format("{\"answer\":\"%s\",\"timeSpentSec\":%d}", answer, timeSpentSec);
        redisTemplate.opsForHash().put(key, "q:" + questionId, value);
    }

    public Map<Object, Object> getAnswers(Long sessionId) {
        String key = ANSWERS_PREFIX + sessionId;
        return redisTemplate.opsForHash().entries(key);
    }

    public void deleteSession(Long userId, Long sessionId) {
        redisTemplate.delete(List.of(
            SESSION_PREFIX + userId + ":" + sessionId,
            ANSWERS_PREFIX + sessionId
        ));
    }
}
```

---

## Section 8: DTOs

```java
// StartExamResponse.java
@Getter @Setter @Builder
public class StartExamResponse {
    private Long sessionId;
    private String examTitle;
    private Integer duration;
    private LocalDateTime endTime;
    private Integer totalQuestions;
    private List<QuestionDto> questions;
}

// QuestionDto.java (for exam-taking, NO correctAnswer/explanation)
@Getter @Setter @Builder
public class QuestionDto {
    private Long id;
    private Integer orderIndex;
    private String content;
    private String type;
    private List<String> options;
    private String imageUrl;
}

// SubmitAnswerRequest.java
@Getter @Setter
public class SubmitAnswerRequest {
    @NotNull private Long questionId;
    @NotBlank private String answer;
    private Integer timeSpentSec;
}

// ExamResultResponse.java
@Getter @Setter @Builder
public class ExamResultResponse {
    private Long sessionId;
    private BigDecimal score;
    private Integer correctCount;
    private Integer totalCount;
    private String timeTaken;
    private List<TopicBreakdown> topicBreakdown;
}

// TopicBreakdown.java
@Getter @Setter @AllArgsConstructor
public class TopicBreakdown {
    private String topicName;
    private int correct;
    private int total;
    private double percentage;
}

// AnswerData.java (internal, stored in Redis)
@Getter @Setter @AllArgsConstructor @NoArgsConstructor
public class AnswerData {
    private String answer;
    private Integer timeSpentSec;
}
```

---

## Section 9: Controller

**File**: `src/main/java/com/tsamaster/modules/session/controller/TestSessionController.java`

```java
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
@Tag(name = "Exam Sessions")
public class TestSessionController {

    private final TestSessionService sessionService;

    @PostMapping("/exams/{examId}/start")
    public ApiResponse<StartExamResponse> startExam(@PathVariable Long examId) {
        Long userId = SecurityUtils.getCurrentUserId();
        return ApiResponse.ok(sessionService.startExam(userId, examId));
    }

    @PostMapping("/sessions/{sessionId}/answer")
    public ApiResponse<Void> submitAnswer(
            @PathVariable Long sessionId,
            @Valid @RequestBody SubmitAnswerRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        sessionService.submitAnswer(userId, sessionId, request);
        return ApiResponse.ok("Answer saved", null);
    }

    @PostMapping("/sessions/{sessionId}/finish")
    public ApiResponse<ExamResultResponse> finishExam(@PathVariable Long sessionId) {
        Long userId = SecurityUtils.getCurrentUserId();
        return ApiResponse.ok(sessionService.finishExam(userId, sessionId));
    }

    @GetMapping("/sessions/{sessionId}/review")
    public ApiResponse<ExamReviewResponse> reviewExam(@PathVariable Long sessionId) {
        Long userId = SecurityUtils.getCurrentUserId();
        return ApiResponse.ok(sessionService.reviewExam(userId, sessionId));
    }
}
```

---

## Section 10: Agent Implementation Steps

1. Add `spring-boot-starter-data-redis` dependency.
2. Create `RedisConfig.java`.
3. Create `RedisSessionService.java`.
4. Create all DTOs listed in Section 8.
5. Create `TestSessionService.java` with `startExam`, `submitAnswer`, `finishExam`, `reviewExam`.
6. Create `TestSessionController.java`.
7. Create `SessionExpirationScheduler.java`.
8. Add `@EnableScheduling` to the main application class.
9. **Test flow**:
   a. Start Redis locally (`docker run -p 6379:6379 redis:7`).
   b. POST `/api/v1/exams/1/start` -> get sessionId + questions.
   c. POST `/api/v1/sessions/123/answer` multiple times.
   d. POST `/api/v1/sessions/123/finish` -> verify score is calculated.
   e. Verify Redis keys are cleaned up after finish.
   f. GET `/api/v1/sessions/123/review` -> verify all answers + explanations returned.
10. Write unit test for scoring logic with mocked Redis.
