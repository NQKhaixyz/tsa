package com.tsamaster.modules.session.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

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
        String value = String.format("{\"answer\":\"%s\",\"timeSpentSec\":%d}", answer, timeSpentSec != null ? timeSpentSec : 0);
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
