package com.tsamaster.modules.session.dto;

import lombok.*;

@Getter @Setter @AllArgsConstructor @NoArgsConstructor
public class TopicBreakdown {
    private String topicName;
    private int correct;
    private int total;
    private double percentage;
}
