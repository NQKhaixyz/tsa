package com.tsamaster.modules.session.dto;

import lombok.*;
import java.util.List;

@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
public class ReviewQuestionDto {
    private Long questionId;
    private Integer orderIndex;
    private String content;
    private String type;
    private List<String> options;
    private String correctAnswer;
    private String userAnswer;
    private boolean isCorrect;
    private String explanation;
    private Integer timeSpentSec;
}
