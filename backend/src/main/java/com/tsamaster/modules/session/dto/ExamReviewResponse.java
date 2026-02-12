package com.tsamaster.modules.session.dto;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;

@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
public class ExamReviewResponse {
    private Long sessionId;
    private String examTitle;
    private BigDecimal score;
    private Integer correctCount;
    private Integer totalCount;
    private List<ReviewQuestionDto> questions;
}
