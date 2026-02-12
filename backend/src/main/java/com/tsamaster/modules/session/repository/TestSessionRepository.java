package com.tsamaster.modules.session.repository;

import com.tsamaster.modules.session.entity.TestSession;
import com.tsamaster.modules.common.enums.SessionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface TestSessionRepository extends JpaRepository<TestSession, Long> {
    List<TestSession> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<TestSession> findByUserIdAndExamIdAndStatus(Long userId, Long examId, SessionStatus status);
    long countByUserIdAndStatus(Long userId, SessionStatus status);
    List<TestSession> findByUserIdAndStatus(Long userId, SessionStatus status);
    List<TestSession> findByUserIdAndStatusAndCreatedAtAfterOrderByCreatedAtAsc(
        Long userId, SessionStatus status, LocalDateTime since);
    List<TestSession> findByStatusAndEndTimeBefore(SessionStatus status, LocalDateTime time);
    long countByExamIdAndStatus(Long examId, SessionStatus status);
}
