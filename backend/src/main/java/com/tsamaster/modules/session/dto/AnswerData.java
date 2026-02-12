package com.tsamaster.modules.session.dto;

import lombok.*;

@Getter @Setter @AllArgsConstructor @NoArgsConstructor
public class AnswerData {
    private String answer;
    private Integer timeSpentSec;
}
