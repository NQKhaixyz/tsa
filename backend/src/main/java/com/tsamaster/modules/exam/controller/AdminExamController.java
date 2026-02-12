package com.tsamaster.modules.exam.controller;

import com.tsamaster.modules.common.dto.ApiResponse;
import com.tsamaster.modules.exam.dto.CreateExamRequest;
import com.tsamaster.modules.exam.dto.ExamDetailResponse;
import com.tsamaster.modules.exam.service.ExamService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/exams")
@RequiredArgsConstructor
@Tag(name = "Admin - Exams")
public class AdminExamController {

    private final ExamService examService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<ExamDetailResponse> create(@Valid @RequestBody CreateExamRequest request) {
        return ApiResponse.ok("Exam created", examService.create(request));
    }

    @PutMapping("/{id}")
    public ApiResponse<ExamDetailResponse> update(@PathVariable Long id, @Valid @RequestBody CreateExamRequest request) {
        return ApiResponse.ok(examService.update(id, request));
    }

    @PatchMapping("/{id}/publish")
    public ApiResponse<Void> publish(@PathVariable Long id) {
        examService.publish(id);
        return ApiResponse.ok("Exam published", null);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        examService.delete(id);
        return ApiResponse.ok("Exam deleted", null);
    }
}
