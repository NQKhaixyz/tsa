package com.tsamaster.modules.user.service;

import com.tsamaster.modules.common.exception.BusinessException;
import com.tsamaster.modules.common.exception.ResourceNotFoundException;
import com.tsamaster.modules.common.enums.SessionStatus;
import com.tsamaster.modules.session.repository.TestSessionRepository;
import com.tsamaster.modules.user.dto.UpdateProfileRequest;
import com.tsamaster.modules.user.dto.UserProfileResponse;
import com.tsamaster.modules.user.entity.User;
import com.tsamaster.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final TestSessionRepository sessionRepository;

    @Transactional(readOnly = true)
    public UserProfileResponse getProfile(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        long totalExams = sessionRepository.countByUserIdAndStatus(userId, SessionStatus.COMPLETED);

        return UserProfileResponse.builder()
            .id(user.getId())
            .username(user.getUsername())
            .email(user.getEmail())
            .fullName(user.getFullName())
            .role(user.getRole().name())
            .subscriptionType(user.getSubscriptionType().name())
            .balance(user.getBalance())
            .totalExamsTaken(totalExams)
            .createdAt(user.getCreatedAt())
            .build();
    }

    @Transactional
    public UserProfileResponse updateProfile(Long userId, UpdateProfileRequest request) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (request.getFullName() != null) {
            user.setFullName(request.getFullName());
        }
        if (request.getEmail() != null && !request.getEmail().equals(user.getEmail())) {
            if (userRepository.existsByEmail(request.getEmail())) {
                throw new BusinessException("Email already exists");
            }
            user.setEmail(request.getEmail());
        }

        userRepository.save(user);
        return getProfile(userId);
    }
}
