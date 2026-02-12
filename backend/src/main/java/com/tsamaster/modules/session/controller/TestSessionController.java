package com.tsamaster.modules.session.controller;

import com.tsamaster.modules.auth.security.SecurityUtils;
import com.tsamaster.modules.common.dto.ApiResponse;
import com.tsamaster.modules.session.dto.*;
import com.tsamaster.modules.session.service.TestSessionService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
@Tag(name = "Exam Sessions")
public class TestSessionController {

    private final TestSessionService sessionService;

    @PostMapping("/exams/{examId}/start")
    public ApiResponse<StartExamResponse> startExam(@PathVariable Long examId) {
        Long userId = SecurityUtils.getCurrentUserId();
        return ApiResponse.ok(sessionService.startExam(userId, examId));
    }

    @PostMapping("/sessions/{sessionId}/answer")
    public ApiResponse<Void> submitAnswer(
            @PathVariable Long sessionId,
            @Valid @RequestBody SubmitAnswerRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        sessionService.submitAnswer(userId, sessionId, request);
        return ApiResponse.ok("Answer saved", null);
    }

    @PostMapping("/sessions/{sessionId}/finish")
    public ApiResponse<ExamResultResponse> finishExam(@PathVariable Long sessionId) {
        Long userId = SecurityUtils.getCurrentUserId();
        return ApiResponse.ok(sessionService.finishExam(userId, sessionId));
    }

    @GetMapping("/sessions/{sessionId}/review")
    public ApiResponse<ExamReviewResponse> reviewExam(@PathVariable Long sessionId) {
        Long userId = SecurityUtils.getCurrentUserId();
        return ApiResponse.ok(sessionService.reviewExam(userId, sessionId));
    }
}
