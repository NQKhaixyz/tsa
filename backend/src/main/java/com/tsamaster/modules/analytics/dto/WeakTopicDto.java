package com.tsamaster.modules.analytics.dto;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WeakTopicDto {
    private String topicName;
    private double percentage;
    private String message;
    private long totalQuestions;
    private long correctCount;
}
