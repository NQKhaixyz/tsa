package com.tsamaster.modules.exam.controller;

import com.tsamaster.modules.common.dto.ApiResponse;
import com.tsamaster.modules.common.dto.PageResponse;
import com.tsamaster.modules.common.enums.ExamType;
import com.tsamaster.modules.exam.dto.ExamDetailResponse;
import com.tsamaster.modules.exam.dto.ExamListResponse;
import com.tsamaster.modules.exam.service.ExamService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/exams")
@RequiredArgsConstructor
@Tag(name = "Exams")
public class ExamController {

    private final ExamService examService;

    @GetMapping
    public ApiResponse<PageResponse<ExamListResponse>> findAll(
            @RequestParam(required = false) ExamType type,
            @RequestParam(required = false) Boolean free,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ApiResponse.ok(PageResponse.from(examService.findPublished(type, free, PageRequest.of(page, size))));
    }

    @GetMapping("/{id}")
    public ApiResponse<ExamDetailResponse> findById(@PathVariable Long id) {
        return ApiResponse.ok(examService.findById(id));
    }
}
