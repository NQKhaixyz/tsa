package com.tsamaster.modules.user.dto;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter @Setter @Builder
@NoArgsConstructor @AllArgsConstructor
public class UserProfileResponse {
    private Long id;
    private String username;
    private String email;
    private String fullName;
    private String role;
    private String subscriptionType;
    private BigDecimal balance;
    private long totalExamsTaken;
    private LocalDateTime createdAt;
}
