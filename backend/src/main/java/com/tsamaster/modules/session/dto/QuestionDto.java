package com.tsamaster.modules.session.dto;

import lombok.*;
import java.util.List;

@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
public class QuestionDto {
    private Long id;
    private Integer orderIndex;
    private String content;
    private String type;
    private List<String> options;
    private String imageUrl;
}
