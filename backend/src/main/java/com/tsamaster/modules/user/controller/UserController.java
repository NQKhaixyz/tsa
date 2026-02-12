package com.tsamaster.modules.user.controller;

import com.tsamaster.modules.auth.security.SecurityUtils;
import com.tsamaster.modules.common.dto.ApiResponse;
import com.tsamaster.modules.user.dto.UpdateProfileRequest;
import com.tsamaster.modules.user.dto.UserProfileResponse;
import com.tsamaster.modules.user.service.UserService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/user")
@RequiredArgsConstructor
@Tag(name = "User")
public class UserController {

    private final UserService userService;

    @GetMapping("/profile")
    public ApiResponse<UserProfileResponse> getProfile() {
        Long userId = SecurityUtils.getCurrentUserId();
        return ApiResponse.ok(userService.getProfile(userId));
    }

    @PutMapping("/profile")
    public ApiResponse<UserProfileResponse> updateProfile(@Valid @RequestBody UpdateProfileRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        return ApiResponse.ok(userService.updateProfile(userId, request));
    }
}
