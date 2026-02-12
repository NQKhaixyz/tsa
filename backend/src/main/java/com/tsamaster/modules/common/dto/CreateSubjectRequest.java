package com.tsamaster.modules.common.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter @Setter
public class CreateSubjectRequest {
    @NotBlank @Size(max = 100)
    private String name;

    @NotBlank @Size(max = 20)
    private String code;

    @Size(max = 500)
    private String description;
}
