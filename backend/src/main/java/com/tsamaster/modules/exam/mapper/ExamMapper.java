package com.tsamaster.modules.exam.mapper;

import com.tsamaster.modules.exam.dto.ExamDetailResponse;
import com.tsamaster.modules.exam.dto.ExamListResponse;
import com.tsamaster.modules.exam.entity.Exam;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;

@Component
public class ExamMapper {
    public ExamListResponse toListResponse(Exam exam, long attemptCount) {
        return ExamListResponse.builder()
                .id(exam.getId())
                .title(exam.getTitle())
                .description(exam.getDescription())
                .duration(exam.getDuration())
                .totalQuestions(exam.getTotalQuestions())
                .examType(exam.getExamType().name())
                .price(exam.getPrice())
                .isFree(exam.getPrice().compareTo(BigDecimal.ZERO) == 0)
                .attemptCount(attemptCount)
                .build();
    }

    public ExamDetailResponse toDetailResponse(Exam exam, long attemptCount) {
        return ExamDetailResponse.builder()
                .id(exam.getId())
                .title(exam.getTitle())
                .description(exam.getDescription())
                .duration(exam.getDuration())
                .totalQuestions(exam.getTotalQuestions())
                .examType(exam.getExamType().name())
                .status(exam.getStatus().name())
                .price(exam.getPrice())
                .isFree(exam.getPrice().compareTo(BigDecimal.ZERO) == 0)
                .attemptCount(attemptCount)
                .createdAt(exam.getCreatedAt())
                .build();
    }
}
