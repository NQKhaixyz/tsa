package com.tsamaster.modules.analytics.controller;

import com.tsamaster.modules.analytics.dto.*;
import com.tsamaster.modules.analytics.service.AnalyticsService;
import com.tsamaster.modules.auth.security.SecurityUtils;
import com.tsamaster.modules.common.dto.ApiResponse;
import com.tsamaster.modules.common.enums.ExamType;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/analytics")
@RequiredArgsConstructor
@Tag(name = "Analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/overview")
    public ApiResponse<OverviewResponse> getOverview(
            @RequestParam(required = false) ExamType examType) {
        Long userId = SecurityUtils.getCurrentUserId();
        return ApiResponse.ok(analyticsService.getOverview(userId, examType));
    }

    @GetMapping("/history")
    public ApiResponse<HistoryResponse> getHistory(
            @RequestParam(defaultValue = "6") int months) {
        Long userId = SecurityUtils.getCurrentUserId();
        return ApiResponse.ok(analyticsService.getHistory(userId, months));
    }

    @GetMapping("/speed")
    public ApiResponse<SpeedResponse> getSpeedAnalysis() {
        Long userId = SecurityUtils.getCurrentUserId();
        return ApiResponse.ok(analyticsService.getSpeedAnalysis(userId));
    }
}
