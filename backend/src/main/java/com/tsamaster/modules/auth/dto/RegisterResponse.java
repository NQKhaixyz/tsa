package com.tsamaster.modules.auth.dto;

import lombok.*;

@Getter @Setter @Builder
@NoArgsConstructor @AllArgsConstructor
public class RegisterResponse {
    private Long id;
    private String username;
    private String email;
}
