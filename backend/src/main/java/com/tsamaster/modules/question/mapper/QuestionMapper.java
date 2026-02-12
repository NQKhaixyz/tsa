package com.tsamaster.modules.question.mapper;

import com.tsamaster.modules.question.dto.QuestionResponse;
import com.tsamaster.modules.question.entity.Question;
import org.springframework.stereotype.Component;

@Component
public class QuestionMapper {
    public QuestionResponse toResponse(Question question) {
        return QuestionResponse.builder()
                .id(question.getId())
                .content(question.getContent())
                .type(question.getType().name())
                .difficultyLevel(question.getDifficultyLevel())
                .options(question.getOptions())
                .correctAnswer(question.getCorrectAnswer())
                .explanation(question.getExplanation())
                .imageUrl(question.getImageUrl())
                .topicId(question.getTopic().getId())
                .topicName(question.getTopic().getName())
                .subjectName(question.getTopic().getSubject().getName())
                .createdAt(question.getCreatedAt())
                .build();
    }
}
