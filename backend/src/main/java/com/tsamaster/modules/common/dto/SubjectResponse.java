package com.tsamaster.modules.common.dto;

import lombok.*;
import java.util.List;

@Getter @Setter @Builder
@NoArgsConstructor @AllArgsConstructor
public class SubjectResponse {
    private Long id;
    private String name;
    private String code;
    private String description;
    private List<TopicResponse> topics;

    @Getter @Setter @Builder
    @NoArgsConstructor @AllArgsConstructor
    public static class TopicResponse {
        private Long id;
        private String name;
        private String code;
        private String description;
    }
}
