package com.tsamaster.modules.session.dto;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;

@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
public class ExamResultResponse {
    private Long sessionId;
    private BigDecimal score;
    private Integer correctCount;
    private Integer totalCount;
    private String timeTaken;
    private List<TopicBreakdown> topicBreakdown;
}
