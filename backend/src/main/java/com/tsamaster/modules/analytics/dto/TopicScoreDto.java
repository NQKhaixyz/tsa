package com.tsamaster.modules.analytics.dto;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TopicScoreDto {
    private String topicName;
    private String subjectName;
    private long correct;
    private long total;
    private double percentage;
    private Double avgTimeSec;
}
