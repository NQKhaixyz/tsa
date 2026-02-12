package com.tsamaster.modules.session.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tsamaster.modules.common.enums.ExamStatus;
import com.tsamaster.modules.common.enums.SessionStatus;
import com.tsamaster.modules.common.enums.SubscriptionType;
import com.tsamaster.modules.common.exception.BusinessException;
import com.tsamaster.modules.common.exception.ResourceNotFoundException;
import com.tsamaster.modules.exam.entity.Exam;
import com.tsamaster.modules.exam.entity.ExamQuestion;
import com.tsamaster.modules.exam.repository.ExamRepository;
import com.tsamaster.modules.question.entity.Question;
import com.tsamaster.modules.session.dto.*;
import com.tsamaster.modules.session.entity.Answer;
import com.tsamaster.modules.session.entity.TestSession;
import com.tsamaster.modules.session.repository.TestSessionRepository;
import com.tsamaster.modules.user.entity.User;
import com.tsamaster.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class TestSessionService {

    private final TestSessionRepository sessionRepository;
    private final ExamRepository examRepository;
    private final UserRepository userRepository;
    private final RedisSessionService redisSessionService;
    private final ObjectMapper objectMapper;

    @Transactional
    public StartExamResponse startExam(Long userId, Long examId) {
        Exam exam = examRepository.findById(examId)
            .orElseThrow(() -> new ResourceNotFoundException("Exam not found"));
        if (exam.getStatus() != ExamStatus.PUBLISHED) {
            throw new BusinessException("Exam is not available");
        }

        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (exam.getPrice().compareTo(BigDecimal.ZERO) > 0
                && user.getSubscriptionType() != SubscriptionType.PREMIUM) {
            if (user.getBalance().compareTo(exam.getPrice()) < 0) {
                throw new BusinessException("Premium subscription or sufficient balance required");
            }
        }

        Optional<TestSession> existing = sessionRepository
            .findByUserIdAndExamIdAndStatus(userId, examId, SessionStatus.ONGOING);
        if (existing.isPresent()) {
            return buildResumeResponse(existing.get());
        }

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

        redisSessionService.createSession(userId, session.getId(), examId, now, endTime, exam.getDuration());

        List<QuestionDto> questionDtos = exam.getExamQuestions().stream()
            .map(eq -> QuestionDto.builder()
                .id(eq.getQuestion().getId())
                .orderIndex(eq.getOrderIndex())
                .content(eq.getQuestion().getContent())
                .type(eq.getQuestion().getType().name())
                .options(eq.getQuestion().getOptions())
                .imageUrl(eq.getQuestion().getImageUrl())
                .build())
            .toList();

        return StartExamResponse.builder()
            .sessionId(session.getId())
            .examTitle(exam.getTitle())
            .duration(exam.getDuration())
            .endTime(endTime)
            .totalQuestions(exam.getTotalQuestions())
            .questions(questionDtos)
            .build();
    }

    private StartExamResponse buildResumeResponse(TestSession session) {
        Exam exam = session.getExam();
        List<QuestionDto> questionDtos = exam.getExamQuestions().stream()
            .map(eq -> QuestionDto.builder()
                .id(eq.getQuestion().getId())
                .orderIndex(eq.getOrderIndex())
                .content(eq.getQuestion().getContent())
                .type(eq.getQuestion().getType().name())
                .options(eq.getQuestion().getOptions())
                .imageUrl(eq.getQuestion().getImageUrl())
                .build())
            .toList();

        return StartExamResponse.builder()
            .sessionId(session.getId())
            .examTitle(exam.getTitle())
            .duration(exam.getDuration())
            .endTime(session.getEndTime())
            .totalQuestions(exam.getTotalQuestions())
            .questions(questionDtos)
            .build();
    }

    public void submitAnswer(Long userId, Long sessionId, SubmitAnswerRequest request) {
        if (!redisSessionService.isSessionActive(userId, sessionId)) {
            throw new BusinessException("Session not found or expired");
        }

        LocalDateTime endTime = redisSessionService.getEndTime(userId, sessionId);
        if (endTime != null && LocalDateTime.now().isAfter(endTime)) {
            throw new BusinessException("Time has expired");
        }

        redisSessionService.saveAnswer(sessionId, request.getQuestionId(), request.getAnswer(), request.getTimeSpentSec());
    }

    @Transactional
    public ExamResultResponse finishExam(Long userId, Long sessionId) {
        TestSession session = sessionRepository.findById(sessionId)
            .orElseThrow(() -> new ResourceNotFoundException("Session not found"));
        if (!session.getUser().getId().equals(userId)) {
            throw new BusinessException("Unauthorized");
        }
        if (session.getStatus() != SessionStatus.ONGOING) {
            throw new BusinessException("Session already completed");
        }

        Map<Object, Object> redisAnswers = redisSessionService.getAnswers(sessionId);

        List<ExamQuestion> examQuestions = session.getExam().getExamQuestions();
        Map<Long, Question> questionMap = examQuestions.stream()
            .collect(Collectors.toMap(
                eq -> eq.getQuestion().getId(),
                ExamQuestion::getQuestion
            ));

        int correctCount = 0;
        List<Answer> answers = new ArrayList<>();

        for (Map.Entry<Object, Object> entry : redisAnswers.entrySet()) {
            try {
                String key = (String) entry.getKey();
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
            } catch (Exception e) {
                log.error("Error processing answer: {}", entry.getKey(), e);
            }
        }

        int totalCount = examQuestions.size();
        BigDecimal score = totalCount > 0
            ? BigDecimal.valueOf(correctCount)
                .multiply(BigDecimal.valueOf(100))
                .divide(BigDecimal.valueOf(totalCount), 2, RoundingMode.HALF_UP)
            : BigDecimal.ZERO;

        session.setStatus(SessionStatus.COMPLETED);
        session.setEndTime(LocalDateTime.now());
        session.setScore(score);
        session.setCorrectCount(correctCount);
        session.setTotalCount(totalCount);
        session.getAnswers().addAll(answers);
        sessionRepository.save(session);

        redisSessionService.deleteSession(userId, sessionId);

        List<TopicBreakdown> breakdown = buildTopicBreakdown(answers);

        return ExamResultResponse.builder()
            .sessionId(sessionId)
            .score(score)
            .correctCount(correctCount)
            .totalCount(totalCount)
            .timeTaken(calculateTimeTaken(session.getStartTime(), session.getEndTime()))
            .topicBreakdown(breakdown)
            .build();
    }

    @Transactional(readOnly = true)
    public ExamReviewResponse reviewExam(Long userId, Long sessionId) {
        TestSession session = sessionRepository.findById(sessionId)
            .orElseThrow(() -> new ResourceNotFoundException("Session not found"));
        if (!session.getUser().getId().equals(userId)) {
            throw new BusinessException("Unauthorized");
        }
        if (session.getStatus() != SessionStatus.COMPLETED) {
            throw new BusinessException("Session not completed yet");
        }

        Map<Long, Answer> answerMap = session.getAnswers().stream()
            .collect(Collectors.toMap(a -> a.getQuestion().getId(), a -> a));

        List<ReviewQuestionDto> questions = session.getExam().getExamQuestions().stream()
            .map(eq -> {
                Question q = eq.getQuestion();
                Answer a = answerMap.get(q.getId());
                return ReviewQuestionDto.builder()
                    .questionId(q.getId())
                    .orderIndex(eq.getOrderIndex())
                    .content(q.getContent())
                    .type(q.getType().name())
                    .options(q.getOptions())
                    .correctAnswer(q.getCorrectAnswer())
                    .userAnswer(a != null ? a.getUserAnswer() : null)
                    .isCorrect(a != null && Boolean.TRUE.equals(a.getIsCorrect()))
                    .explanation(q.getExplanation())
                    .timeSpentSec(a != null ? a.getTimeSpentSec() : null)
                    .build();
            })
            .toList();

        return ExamReviewResponse.builder()
            .sessionId(sessionId)
            .examTitle(session.getExam().getTitle())
            .score(session.getScore())
            .correctCount(session.getCorrectCount())
            .totalCount(session.getTotalCount())
            .questions(questions)
            .build();
    }

    private List<TopicBreakdown> buildTopicBreakdown(List<Answer> answers) {
        return answers.stream()
            .collect(Collectors.groupingBy(
                a -> a.getQuestion().getTopic().getName()
            ))
            .entrySet().stream()
            .map(e -> {
                long correct = e.getValue().stream().filter(a -> Boolean.TRUE.equals(a.getIsCorrect())).count();
                int total = e.getValue().size();
                double pct = total > 0 ? (double) correct / total * 100 : 0;
                return new TopicBreakdown(e.getKey(), (int) correct, total, pct);
            })
            .sorted(Comparator.comparingDouble(TopicBreakdown::getPercentage))
            .toList();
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
