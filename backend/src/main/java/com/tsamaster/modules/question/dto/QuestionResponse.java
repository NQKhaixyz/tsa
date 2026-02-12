package com.tsamaster.modules.question.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
public class QuestionResponse {
    private Long id;
    private String content;
    private String type;
    private Integer difficultyLevel;
    private List<String> options;
    private String correctAnswer;
    private String explanation;
    private String imageUrl;
    private Long topicId;
    private String topicName;
    private String subjectName;
    private LocalDateTime createdAt;
}
