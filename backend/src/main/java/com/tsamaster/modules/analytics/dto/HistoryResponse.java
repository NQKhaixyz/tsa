package com.tsamaster.modules.analytics.dto;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
public class HistoryResponse {
    private List<SessionHistoryDto> history;
    private List<ProgressPoint> progressTrend;

    @Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
    public static class SessionHistoryDto {
        private Long sessionId;
        private String examTitle;
        private String examType;
        private BigDecimal score;
        private Integer correctCount;
        private Integer totalCount;
        private String timeTaken;
        private LocalDateTime completedAt;
    }

    @Getter @Setter @AllArgsConstructor @NoArgsConstructor
    public static class ProgressPoint {
        private LocalDate date;
        private BigDecimal score;
    }
}
