# 06 - ANALYTICS & ADAPTIVE LEARNING

> **Ref**: IDEA.MD Section 3 (Analytics) & Section 4B
> **Selling Point**: This is the core differentiator - not just scores, but actionable insights.
> **MVP Scope**: Topic-level weakness detection, radar chart, progress history.
> **Future**: IRT-based adaptive difficulty (post-MVP).

---

## Section 1: Analytics Overview API

### API: `GET /api/v1/analytics/overview`
**Access**: Authenticated
**Query Params**: `?examType=TSA` (optional filter)

**Response**:
```json
{
  "success": true,
  "data": {
    "totalExams": 15,
    "averageScore": 68.50,
    "bestScore": 92.00,
    "totalTimeSpentMin": 1350,
    "radarChart": [
      { "subject": "Toan hoc", "score": 80.0 },
      { "subject": "Doc hieu", "score": 50.0 },
      { "subject": "Khoa hoc", "score": 70.0 },
      { "subject": "Tu duy GQVD", "score": 65.0 }
    ],
    "topicScores": [
      { "topicName": "Ham so", "correct": 24, "total": 30, "percentage": 80.0 },
      { "topicName": "Dien xoay chieu", "correct": 4, "total": 20, "percentage": 20.0 },
      { "topicName": "Doc hieu bieu do", "correct": 15, "total": 25, "percentage": 60.0 }
    ],
    "weakTopics": [
      {
        "topicName": "Dien xoay chieu",
        "percentage": 20.0,
        "message": "Ban lam sai 80% cac cau thuoc phan Dien xoay chieu. De xuat on lai chuong nay.",
        "totalQuestions": 20,
        "correctCount": 4
      }
    ]
  }
}
```

### Service Logic

```java
@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final TestSessionRepository sessionRepository;
    private final AnswerRepository answerRepository;

    public OverviewResponse getOverview(Long userId, ExamType examType) {
        // 1. Get all completed sessions
        List<TestSession> sessions = sessionRepository
            .findByUserIdAndStatus(userId, SessionStatus.COMPLETED);

        if (examType != null) {
            sessions = sessions.stream()
                .filter(s -> s.getExam().getExamType() == examType)
                .toList();
        }

        // 2. Basic stats
        int totalExams = sessions.size();
        BigDecimal avgScore = sessions.stream()
            .map(TestSession::getScore)
            .reduce(BigDecimal.ZERO, BigDecimal::add)
            .divide(BigDecimal.valueOf(Math.max(totalExams, 1)), 2, RoundingMode.HALF_UP);
        BigDecimal bestScore = sessions.stream()
            .map(TestSession::getScore)
            .max(BigDecimal::compareTo)
            .orElse(BigDecimal.ZERO);

        // 3. Topic-level analysis (THE KEY QUERY)
        List<TopicScoreProjection> topicScores = answerRepository
            .findTopicScoresByUserId(userId);

        // 4. Build radar chart (aggregate by subject)
        List<RadarPoint> radarChart = buildRadarChart(topicScores);

        // 5. Identify weak topics (below 50% accuracy)
        List<WeakTopicDto> weakTopics = topicScores.stream()
            .filter(ts -> {
                double pct = (double) ts.getCorrectCount() / ts.getTotalCount() * 100;
                return pct < 50.0;
            })
            .map(ts -> {
                double pct = (double) ts.getCorrectCount() / ts.getTotalCount() * 100;
                return WeakTopicDto.builder()
                    .topicName(ts.getTopicName())
                    .percentage(pct)
                    .totalQuestions(ts.getTotalCount())
                    .correctCount(ts.getCorrectCount())
                    .message(String.format(
                        "Ban lam sai %.0f%% cac cau thuoc phan %s. De xuat on lai chuong nay.",
                        100 - pct, ts.getTopicName()))
                    .build();
            })
            .sorted(Comparator.comparingDouble(WeakTopicDto::getPercentage))
            .toList();

        return OverviewResponse.builder()
            .totalExams(totalExams)
            .averageScore(avgScore)
            .bestScore(bestScore)
            .radarChart(radarChart)
            .topicScores(topicScores.stream().map(this::toDto).toList())
            .weakTopics(weakTopics)
            .build();
    }
}
```

---

## Section 2: Topic Weakness Detection

### Core Query (Native SQL for reference)

This is the fundamental query that powers the analytics:

```sql
SELECT
    t.name AS topic_name,
    s.name AS subject_name,
    COUNT(a.id) AS total_count,
    SUM(CASE WHEN a.is_correct = true THEN 1 ELSE 0 END) AS correct_count,
    ROUND(
        SUM(CASE WHEN a.is_correct = true THEN 1 ELSE 0 END)::numeric
        / COUNT(a.id) * 100, 2
    ) AS accuracy_pct,
    AVG(a.time_spent_sec) AS avg_time_sec
FROM answers a
JOIN questions q ON a.question_id = q.id
JOIN topics t ON q.topic_id = t.id
JOIN subjects s ON t.subject_id = s.id
JOIN test_sessions ts ON a.session_id = ts.id
WHERE ts.user_id = :userId
  AND ts.status = 'COMPLETED'
GROUP BY t.name, s.name
ORDER BY accuracy_pct ASC;
```

### JPA Repository Query

```java
public interface AnswerRepository extends JpaRepository<Answer, Long> {

    // Topic-level performance
    @Query("""
        SELECT t.name as topicName,
               s.name as subjectName,
               COUNT(a) as totalCount,
               SUM(CASE WHEN a.isCorrect = true THEN 1L ELSE 0L END) as correctCount,
               AVG(a.timeSpentSec) as avgTimeSec
        FROM Answer a
        JOIN a.question q
        JOIN q.topic t
        JOIN t.subject s
        WHERE a.session.user.id = :userId
          AND a.session.status = 'COMPLETED'
        GROUP BY t.name, s.name
        ORDER BY (SUM(CASE WHEN a.isCorrect = true THEN 1.0 ELSE 0.0 END) / COUNT(a)) ASC
    """)
    List<TopicScoreProjection> findTopicScoresByUserId(@Param("userId") Long userId);

    // Subject-level performance (for radar chart)
    @Query("""
        SELECT s.name as subjectName,
               COUNT(a) as totalCount,
               SUM(CASE WHEN a.isCorrect = true THEN 1L ELSE 0L END) as correctCount
        FROM Answer a
        JOIN a.question q
        JOIN q.topic t
        JOIN t.subject s
        WHERE a.session.user.id = :userId
          AND a.session.status = 'COMPLETED'
        GROUP BY s.name
    """)
    List<SubjectScoreProjection> findSubjectScoresByUserId(@Param("userId") Long userId);
}
```

### Projection Interfaces

```java
// TopicScoreProjection.java
public interface TopicScoreProjection {
    String getTopicName();
    String getSubjectName();
    Long getTotalCount();
    Long getCorrectCount();
    Double getAvgTimeSec();
}

// SubjectScoreProjection.java
public interface SubjectScoreProjection {
    String getSubjectName();
    Long getTotalCount();
    Long getCorrectCount();
}
```

---

## Section 3: Progress History API

### API: `GET /api/v1/analytics/history`
**Access**: Authenticated
**Query Params**: `?months=6` (default 6, max 12)

**Response**:
```json
{
  "success": true,
  "data": {
    "history": [
      {
        "sessionId": 10,
        "examTitle": "TSA Mock 1",
        "examType": "TSA",
        "score": 55.00,
        "correctCount": 27,
        "totalCount": 50,
        "timeTaken": "01:20:00",
        "completedAt": "2026-01-05T14:30:00"
      },
      {
        "sessionId": 15,
        "examTitle": "TSA Mock 2",
        "examType": "TSA",
        "score": 68.00,
        "correctCount": 34,
        "totalCount": 50,
        "timeTaken": "01:10:45",
        "completedAt": "2026-01-10T16:00:00"
      }
    ],
    "progressTrend": [
      { "date": "2026-01-05", "score": 55.00 },
      { "date": "2026-01-10", "score": 68.00 },
      { "date": "2026-01-15", "score": 72.00 }
    ]
  }
}
```

**Service Logic**:

```java
public HistoryResponse getHistory(Long userId, int months) {
    LocalDateTime since = LocalDateTime.now().minusMonths(months);

    List<TestSession> sessions = sessionRepository
        .findByUserIdAndStatusAndCreatedAtAfterOrderByCreatedAtAsc(
            userId, SessionStatus.COMPLETED, since);

    List<SessionHistoryDto> history = sessions.stream()
        .map(s -> SessionHistoryDto.builder()
            .sessionId(s.getId())
            .examTitle(s.getExam().getTitle())
            .examType(s.getExam().getExamType().name())
            .score(s.getScore())
            .correctCount(s.getCorrectCount())
            .totalCount(s.getTotalCount())
            .timeTaken(calculateTimeTaken(s.getStartTime(), s.getEndTime()))
            .completedAt(s.getEndTime())
            .build())
        .toList();

    List<ProgressPoint> trend = sessions.stream()
        .map(s -> new ProgressPoint(s.getEndTime().toLocalDate(), s.getScore()))
        .toList();

    return HistoryResponse.builder()
        .history(history)
        .progressTrend(trend)
        .build();
}
```

---

## Section 4: Speed Analysis (Bonus Feature)

For the "Vua toc do" (Speed King) feature mentioned in IDEA.MD:

### API: `GET /api/v1/analytics/speed`

```json
{
  "success": true,
  "data": {
    "averageTimePerQuestion": 45.2,
    "fastestTopic": { "topicName": "Xac suat", "avgTimeSec": 28.5 },
    "slowestTopic": { "topicName": "Hinh hoc khong gian", "avgTimeSec": 95.3 },
    "speedByTopic": [
      { "topicName": "Xac suat", "avgTimeSec": 28.5, "accuracy": 85.0 },
      { "topicName": "Ham so", "avgTimeSec": 42.1, "accuracy": 75.0 },
      { "topicName": "Hinh hoc khong gian", "avgTimeSec": 95.3, "accuracy": 40.0 }
    ]
  }
}
```

**Query**:
```java
@Query("""
    SELECT t.name as topicName,
           AVG(a.timeSpentSec) as avgTimeSec,
           ROUND(SUM(CASE WHEN a.isCorrect = true THEN 1.0 ELSE 0.0 END) / COUNT(a) * 100, 2) as accuracy
    FROM Answer a
    JOIN a.question q
    JOIN q.topic t
    WHERE a.session.user.id = :userId
      AND a.session.status = 'COMPLETED'
      AND a.timeSpentSec IS NOT NULL
    GROUP BY t.name
    ORDER BY avgTimeSec ASC
""")
List<SpeedByTopicProjection> findSpeedByTopic(@Param("userId") Long userId);
```

---

## Section 5: Future - Adaptive Learning (Post-MVP)

**Not for MVP**, but the data structure is ready:

1. **IRT (Item Response Theory)**: Use `difficulty_level` on questions + user's answer patterns to estimate user ability (theta parameter).
2. **Recommendation Engine**: Based on weak topics, recommend specific exams or practice sets.
3. **Spaced Repetition**: Track when user last practiced each topic, suggest review at optimal intervals.

The current schema supports all of these by storing:
- Per-question `difficulty_level`
- Per-answer `is_correct` and `time_spent_sec`
- Per-topic aggregations via SQL GROUP BY

---

## Section 6: Controller

```java
@RestController
@RequestMapping("/api/v1/analytics")
@RequiredArgsConstructor
@Tag(name = "Analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/overview")
    public ApiResponse<OverviewResponse> getOverview(
            @RequestParam(required = false) ExamType examType) {
        Long userId = SecurityUtils.getCurrentUserId();
        return ApiResponse.ok(analyticsService.getOverview(userId, examType));
    }

    @GetMapping("/history")
    public ApiResponse<HistoryResponse> getHistory(
            @RequestParam(defaultValue = "6") int months) {
        Long userId = SecurityUtils.getCurrentUserId();
        return ApiResponse.ok(analyticsService.getHistory(userId, months));
    }

    @GetMapping("/speed")
    public ApiResponse<SpeedResponse> getSpeedAnalysis() {
        Long userId = SecurityUtils.getCurrentUserId();
        return ApiResponse.ok(analyticsService.getSpeedAnalysis(userId));
    }
}
```

---

## Section 7: Agent Implementation Steps

1. Create projection interfaces: `TopicScoreProjection`, `SubjectScoreProjection`, `SpeedByTopicProjection`.
2. Add custom queries to `AnswerRepository`.
3. Add query methods to `TestSessionRepository` for history.
4. Create all DTOs: `OverviewResponse`, `WeakTopicDto`, `HistoryResponse`, `SpeedResponse`.
5. Implement `AnalyticsService` with all three methods.
6. Create `AnalyticsController`.
7. **Test with seed data**:
   a. Create subjects: Toan, Doc hieu, Khoa hoc, Tu duy.
   b. Create topics under each subject.
   c. Create questions assigned to topics.
   d. Create exam, take it, finish it.
   e. Call analytics endpoints and verify correctness.
8. Write unit test for weakness detection logic (edge cases: 0 answers, all correct, all wrong).
