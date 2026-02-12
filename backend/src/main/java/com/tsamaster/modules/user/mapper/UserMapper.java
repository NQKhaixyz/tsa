package com.tsamaster.modules.user.mapper;

import com.tsamaster.modules.user.dto.UserProfileResponse;
import com.tsamaster.modules.user.entity.User;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {
    public UserProfileResponse toProfileResponse(User user, long totalExamsTaken) {
        return UserProfileResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole().name())
                .subscriptionType(user.getSubscriptionType().name())
                .balance(user.getBalance())
                .totalExamsTaken(totalExamsTaken)
                .createdAt(user.getCreatedAt())
                .build();
    }
}
