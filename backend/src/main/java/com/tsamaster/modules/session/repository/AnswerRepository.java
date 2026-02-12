package com.tsamaster.modules.session.repository;

import com.tsamaster.modules.session.entity.Answer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AnswerRepository extends JpaRepository<Answer, Long> {
    List<Answer> findBySessionId(Long sessionId);
    Optional<Answer> findBySessionIdAndQuestionId(Long sessionId, Long questionId);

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
          AND a.session.status = com.tsamaster.modules.common.enums.SessionStatus.COMPLETED
        GROUP BY t.name, s.name
        ORDER BY (SUM(CASE WHEN a.isCorrect = true THEN 1.0 ELSE 0.0 END) / COUNT(a)) ASC
    """)
    List<TopicScoreProjection> findTopicScoresByUserId(@Param("userId") Long userId);

    @Query("""
        SELECT s.name as subjectName,
               COUNT(a) as totalCount,
               SUM(CASE WHEN a.isCorrect = true THEN 1L ELSE 0L END) as correctCount
        FROM Answer a
        JOIN a.question q
        JOIN q.topic t
        JOIN t.subject s
        WHERE a.session.user.id = :userId
          AND a.session.status = com.tsamaster.modules.common.enums.SessionStatus.COMPLETED
        GROUP BY s.name
    """)
    List<SubjectScoreProjection> findSubjectScoresByUserId(@Param("userId") Long userId);

    @Query("""
        SELECT t.name as topicName,
               AVG(a.timeSpentSec) as avgTimeSec,
               ROUND(SUM(CASE WHEN a.isCorrect = true THEN 1.0 ELSE 0.0 END) / COUNT(a) * 100, 2) as accuracy
        FROM Answer a
        JOIN a.question q
        JOIN q.topic t
        WHERE a.session.user.id = :userId
          AND a.session.status = com.tsamaster.modules.common.enums.SessionStatus.COMPLETED
          AND a.timeSpentSec IS NOT NULL
        GROUP BY t.name
        ORDER BY AVG(a.timeSpentSec) ASC
    """)
    List<SpeedByTopicProjection> findSpeedByTopic(@Param("userId") Long userId);
}
