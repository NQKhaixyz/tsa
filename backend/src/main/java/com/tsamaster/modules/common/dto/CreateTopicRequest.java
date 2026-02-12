package com.tsamaster.modules.common.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter @Setter
public class CreateTopicRequest {
    @NotBlank @Size(max = 100)
    private String name;

    @NotBlank @Size(max = 30)
    private String code;

    @NotNull
    private Long subjectId;

    @Size(max = 500)
    private String description;
}
