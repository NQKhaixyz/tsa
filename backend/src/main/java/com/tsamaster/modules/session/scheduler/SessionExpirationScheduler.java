package com.tsamaster.modules.session.scheduler;

import com.tsamaster.modules.common.enums.SessionStatus;
import com.tsamaster.modules.session.entity.TestSession;
import com.tsamaster.modules.session.repository.TestSessionRepository;
import com.tsamaster.modules.session.service.TestSessionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class SessionExpirationScheduler {

    private final TestSessionRepository sessionRepository;
    private final TestSessionService sessionService;

    @Scheduled(fixedRate = 300000)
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
