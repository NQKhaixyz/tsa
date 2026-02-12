package com.tsamaster.modules.analytics.dto;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SessionHistoryDto {
    private Long sessionId;
    private String examTitle;
    private String examType;
    private BigDecimal score;
    private Integer correctCount;
    private Integer totalCount;
    private String timeTaken;
    private LocalDateTime completedAt;
}
