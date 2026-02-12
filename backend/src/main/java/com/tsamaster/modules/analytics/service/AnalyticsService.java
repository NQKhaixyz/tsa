package com.tsamaster.modules.analytics.service;

import com.tsamaster.modules.analytics.dto.*;
import com.tsamaster.modules.common.enums.ExamType;
import com.tsamaster.modules.common.enums.SessionStatus;
import com.tsamaster.modules.session.entity.TestSession;
import com.tsamaster.modules.session.repository.AnswerRepository;
import com.tsamaster.modules.session.repository.SubjectScoreProjection;
import com.tsamaster.modules.session.repository.SpeedByTopicProjection;
import com.tsamaster.modules.session.repository.TestSessionRepository;
import com.tsamaster.modules.session.repository.TopicScoreProjection;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final TestSessionRepository sessionRepository;
    private final AnswerRepository answerRepository;

    @Transactional(readOnly = true)
    public OverviewResponse getOverview(Long userId, ExamType examType) {
        List<TestSession> sessions = sessionRepository
            .findByUserIdAndStatus(userId, SessionStatus.COMPLETED);

        if (examType != null) {
            sessions = sessions.stream()
                .filter(s -> s.getExam().getExamType() == examType)
                .toList();
        }

        int totalExams = sessions.size();
        BigDecimal avgScore = sessions.isEmpty() ? BigDecimal.ZERO :
            sessions.stream()
                .map(TestSession::getScore)
                .filter(s -> s != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .divide(BigDecimal.valueOf(Math.max(totalExams, 1)), 2, RoundingMode.HALF_UP);
        BigDecimal bestScore = sessions.stream()
            .map(TestSession::getScore)
            .filter(s -> s != null)
            .max(BigDecimal::compareTo)
            .orElse(BigDecimal.ZERO);

        long totalTimeMin = sessions.stream()
            .filter(s -> s.getStartTime() != null && s.getEndTime() != null)
            .mapToLong(s -> Duration.between(s.getStartTime(), s.getEndTime()).toMinutes())
            .sum();

        List<TopicScoreProjection> topicScores = answerRepository.findTopicScoresByUserId(userId);

        List<SubjectScoreProjection> subjectScores = answerRepository.findSubjectScoresByUserId(userId);
        List<OverviewResponse.RadarPoint> radarChart = subjectScores.stream()
            .map(ss -> OverviewResponse.RadarPoint.builder()
                .subject(ss.getSubjectName())
                .score(ss.getTotalCount() > 0
                    ? (double) ss.getCorrectCount() / ss.getTotalCount() * 100
                    : 0)
                .build())
            .toList();

        List<TopicScoreDto> topicScoreDtos = topicScores.stream()
            .map(ts -> {
                double pct = ts.getTotalCount() > 0
                    ? (double) ts.getCorrectCount() / ts.getTotalCount() * 100
                    : 0;
                return TopicScoreDto.builder()
                    .topicName(ts.getTopicName())
                    .correct(ts.getCorrectCount())
                    .total(ts.getTotalCount())
                    .percentage(Math.round(pct * 100.0) / 100.0)
                    .build();
            })
            .toList();

        List<WeakTopicDto> weakTopics = topicScores.stream()
            .filter(ts -> {
                double pct = ts.getTotalCount() > 0
                    ? (double) ts.getCorrectCount() / ts.getTotalCount() * 100
                    : 0;
                return pct < 50.0;
            })
            .map(ts -> {
                double pct = (double) ts.getCorrectCount() / ts.getTotalCount() * 100;
                return WeakTopicDto.builder()
                    .topicName(ts.getTopicName())
                    .percentage(Math.round(pct * 100.0) / 100.0)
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
            .totalTimeSpentMin(totalTimeMin)
            .radarChart(radarChart)
            .topicScores(topicScoreDtos)
            .weakTopics(weakTopics)
            .build();
    }

    @Transactional(readOnly = true)
    public HistoryResponse getHistory(Long userId, int months) {
        LocalDateTime since = LocalDateTime.now().minusMonths(months);

        List<TestSession> sessions = sessionRepository
            .findByUserIdAndStatusAndCreatedAtAfterOrderByCreatedAtAsc(
                userId, SessionStatus.COMPLETED, since);

        List<HistoryResponse.SessionHistoryDto> history = sessions.stream()
            .map(s -> HistoryResponse.SessionHistoryDto.builder()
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

        List<HistoryResponse.ProgressPoint> trend = sessions.stream()
            .filter(s -> s.getEndTime() != null && s.getScore() != null)
            .map(s -> new HistoryResponse.ProgressPoint(s.getEndTime().toLocalDate(), s.getScore()))
            .toList();

        return HistoryResponse.builder()
            .history(history)
            .progressTrend(trend)
            .build();
    }

    @Transactional(readOnly = true)
    public SpeedResponse getSpeedAnalysis(Long userId) {
        List<SpeedByTopicProjection> speedData = answerRepository.findSpeedByTopic(userId);

        List<SpeedResponse.SpeedByTopic> speedByTopic = speedData.stream()
            .map(sd -> SpeedResponse.SpeedByTopic.builder()
                .topicName(sd.getTopicName())
                .avgTimeSec(sd.getAvgTimeSec() != null ? sd.getAvgTimeSec() : 0)
                .accuracy(sd.getAccuracy() != null ? sd.getAccuracy() : 0)
                .build())
            .toList();

        double avgTime = speedByTopic.stream()
            .mapToDouble(SpeedResponse.SpeedByTopic::getAvgTimeSec)
            .average()
            .orElse(0);

        SpeedResponse.SpeedByTopic fastest = speedByTopic.isEmpty() ? null :
            speedByTopic.stream()
                .min(Comparator.comparingDouble(SpeedResponse.SpeedByTopic::getAvgTimeSec))
                .orElse(null);

        SpeedResponse.SpeedByTopic slowest = speedByTopic.isEmpty() ? null :
            speedByTopic.stream()
                .max(Comparator.comparingDouble(SpeedResponse.SpeedByTopic::getAvgTimeSec))
                .orElse(null);

        return SpeedResponse.builder()
            .averageTimePerQuestion(Math.round(avgTime * 10.0) / 10.0)
            .fastestTopic(fastest)
            .slowestTopic(slowest)
            .speedByTopic(speedByTopic)
            .build();
    }

    private String calculateTimeTaken(LocalDateTime start, LocalDateTime end) {
        if (start == null || end == null) return "00:00:00";
        Duration duration = Duration.between(start, end);
        long hours = duration.toHours();
        long minutes = duration.toMinutesPart();
        long seconds = duration.toSecondsPart();
        return String.format("%02d:%02d:%02d", hours, minutes, seconds);
    }
}
