package com.tsamaster.modules.session.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
public class StartExamResponse {
    private Long sessionId;
    private String examTitle;
    private Integer duration;
    private LocalDateTime endTime;
    private Integer totalQuestions;
    private List<QuestionDto> questions;
}
