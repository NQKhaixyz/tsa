package com.tsamaster.modules.analytics.dto;

import lombok.*;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OverviewResponse {
    private int totalExams;
    private BigDecimal averageScore;
    private BigDecimal bestScore;
    private long totalTimeSpentMin;
    private List<RadarPoint> radarChart;
    private List<TopicScoreDto> topicScores;
    private List<WeakTopicDto> weakTopics;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RadarPoint {
        private String subject;
        private double score;
    }
}
