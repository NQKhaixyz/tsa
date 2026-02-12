package com.tsamaster.modules.question.dto;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;
import java.util.List;

@Getter @Setter
public class QuestionRequest {
    @NotBlank
    private String content;

    @NotBlank
    private String type;

    @NotNull @Min(1) @Max(5)
    private Integer difficultyLevel;

    private List<String> options;

    @NotBlank
    private String correctAnswer;

    private String explanation;

    private String imageUrl;

    @NotNull
    private Long topicId;
}
