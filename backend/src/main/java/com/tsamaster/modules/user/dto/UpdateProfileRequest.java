package com.tsamaster.modules.user.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter @Setter
public class UpdateProfileRequest {
    @Size(max = 100)
    private String fullName;

    @Email
    private String email;
}
