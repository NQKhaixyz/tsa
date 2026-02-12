package com.tsamaster.modules.exam.dto;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
public class ExamDetailResponse {
    private Long id;
    private String title;
    private String description;
    private Integer duration;
    private Integer totalQuestions;
    private String examType;
    private String status;
    private BigDecimal price;
    private boolean isFree;
    private long attemptCount;
    private LocalDateTime createdAt;
}
