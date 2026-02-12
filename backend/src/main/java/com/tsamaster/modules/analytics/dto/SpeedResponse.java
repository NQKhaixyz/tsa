package com.tsamaster.modules.analytics.dto;

import lombok.*;
import java.util.List;

@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
public class SpeedResponse {
    private double averageTimePerQuestion;
    private SpeedByTopic fastestTopic;
    private SpeedByTopic slowestTopic;
    private List<SpeedByTopic> speedByTopic;

    @Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
    public static class SpeedByTopic {
        private String topicName;
        private double avgTimeSec;
        private double accuracy;
    }
}
