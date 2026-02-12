package com.tsamaster.modules.exam.service;

import com.tsamaster.modules.common.enums.ExamStatus;
import com.tsamaster.modules.common.enums.ExamType;
import com.tsamaster.modules.common.enums.SessionStatus;
import com.tsamaster.modules.common.exception.BusinessException;
import com.tsamaster.modules.common.exception.ResourceNotFoundException;
import com.tsamaster.modules.exam.dto.*;
import com.tsamaster.modules.exam.entity.Exam;
import com.tsamaster.modules.exam.entity.ExamQuestion;
import com.tsamaster.modules.exam.mapper.ExamMapper;
import com.tsamaster.modules.exam.repository.ExamRepository;
import com.tsamaster.modules.question.entity.Question;
import com.tsamaster.modules.question.repository.QuestionRepository;
import com.tsamaster.modules.session.repository.TestSessionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

@Service
@RequiredArgsConstructor
public class ExamService {

    private final ExamRepository examRepository;
    private final QuestionRepository questionRepository;
    private final TestSessionRepository sessionRepository;
    private final ExamMapper examMapper;

    @Transactional(readOnly = true)
    public Page<ExamListResponse> findPublished(ExamType examType, Boolean free, Pageable pageable) {
        Page<Exam> exams;
        if (examType != null) {
            exams = examRepository.findByStatusAndExamType(ExamStatus.PUBLISHED, examType, pageable);
        } else if (free != null && free) {
            exams = examRepository.findByStatusAndPrice(ExamStatus.PUBLISHED, BigDecimal.ZERO, pageable);
        } else {
            exams = examRepository.findByStatus(ExamStatus.PUBLISHED, pageable);
        }
        return exams.map(exam -> {
            long attempts = sessionRepository.countByExamIdAndStatus(exam.getId(), SessionStatus.COMPLETED);
            return examMapper.toListResponse(exam, attempts);
        });
    }

    @Transactional(readOnly = true)
    public ExamDetailResponse findById(Long id) {
        Exam exam = examRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Exam not found"));
        long attempts = sessionRepository.countByExamIdAndStatus(exam.getId(), SessionStatus.COMPLETED);
        return examMapper.toDetailResponse(exam, attempts);
    }

    @Transactional
    public ExamDetailResponse create(CreateExamRequest request) {
        Exam exam = Exam.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .duration(request.getDuration())
                .examType(ExamType.valueOf(request.getExamType()))
                .price(request.getPrice() != null ? request.getPrice() : BigDecimal.ZERO)
                .status(ExamStatus.DRAFT)
                .totalQuestions(request.getQuestionIds().size())
                .build();

        AtomicInteger index = new AtomicInteger(1);
        List<ExamQuestion> examQuestions = request.getQuestionIds().stream()
                .map(qId -> {
                    Question question = questionRepository.findById(qId)
                            .orElseThrow(() -> new ResourceNotFoundException("Question not found: " + qId));
                    return ExamQuestion.builder()
                            .exam(exam)
                            .question(question)
                            .orderIndex(index.getAndIncrement())
                            .build();
                })
                .toList();

        exam.getExamQuestions().addAll(examQuestions);
        Exam saved = examRepository.save(exam);
        return examMapper.toDetailResponse(saved, 0);
    }

    @Transactional
    public ExamDetailResponse update(Long id, CreateExamRequest request) {
        Exam exam = examRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Exam not found"));

        exam.setTitle(request.getTitle());
        exam.setDescription(request.getDescription());
        exam.setDuration(request.getDuration());
        exam.setExamType(ExamType.valueOf(request.getExamType()));
        exam.setPrice(request.getPrice() != null ? request.getPrice() : BigDecimal.ZERO);

        exam.getExamQuestions().clear();
        AtomicInteger index = new AtomicInteger(1);
        request.getQuestionIds().forEach(qId -> {
            Question question = questionRepository.findById(qId)
                    .orElseThrow(() -> new ResourceNotFoundException("Question not found: " + qId));
            exam.getExamQuestions().add(ExamQuestion.builder()
                    .exam(exam)
                    .question(question)
                    .orderIndex(index.getAndIncrement())
                    .build());
        });

        exam.setTotalQuestions(request.getQuestionIds().size());
        Exam saved = examRepository.save(exam);
        long attempts = sessionRepository.countByExamIdAndStatus(saved.getId(), SessionStatus.COMPLETED);
        return examMapper.toDetailResponse(saved, attempts);
    }

    @Transactional
    public void publish(Long id) {
        Exam exam = examRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Exam not found"));
        if (exam.getExamQuestions().isEmpty()) {
            throw new BusinessException("Cannot publish exam with no questions");
        }
        exam.setStatus(ExamStatus.PUBLISHED);
        examRepository.save(exam);
    }

    @Transactional
    public void delete(Long id) {
        Exam exam = examRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Exam not found"));
        if (exam.getStatus() == ExamStatus.PUBLISHED) {
            throw new BusinessException("Cannot delete published exam. Archive it instead.");
        }
        examRepository.delete(exam);
    }
}
