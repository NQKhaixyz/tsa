package com.tsamaster.modules.exam.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;
import java.math.BigDecimal;
import java.util.List;

@Getter @Setter
public class CreateExamRequest {
    @NotBlank
    private String title;
    private String description;
    @NotNull
    private Integer duration;
    @NotBlank
    private String examType;
    private BigDecimal price;
    @NotNull
    private List<Long> questionIds;
}
