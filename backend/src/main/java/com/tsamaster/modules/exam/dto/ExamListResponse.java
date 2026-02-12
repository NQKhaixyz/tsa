package com.tsamaster.modules.exam.dto;

import lombok.*;
import java.math.BigDecimal;

@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
public class ExamListResponse {
    private Long id;
    private String title;
    private String description;
    private Integer duration;
    private Integer totalQuestions;
    private String examType;
    private BigDecimal price;
    private boolean isFree;
    private long attemptCount;
}
