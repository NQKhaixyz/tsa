package com.tsamaster.modules.question.controller;

import com.tsamaster.modules.common.dto.ApiResponse;
import com.tsamaster.modules.common.dto.PageResponse;
import com.tsamaster.modules.question.dto.QuestionRequest;
import com.tsamaster.modules.question.dto.QuestionResponse;
import com.tsamaster.modules.question.service.QuestionService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/questions")
@RequiredArgsConstructor
@Tag(name = "Admin - Questions")
public class AdminQuestionController {

    private final QuestionService questionService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<QuestionResponse> create(@Valid @RequestBody QuestionRequest request) {
        return ApiResponse.ok("Question created", questionService.create(request));
    }

    @GetMapping
    public ApiResponse<PageResponse<QuestionResponse>> findAll(
            @RequestParam(required = false) Long topicId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.ok(PageResponse.from(questionService.findAll(topicId, PageRequest.of(page, size))));
    }

    @GetMapping("/{id}")
    public ApiResponse<QuestionResponse> findById(@PathVariable Long id) {
        return ApiResponse.ok(questionService.findById(id));
    }

    @PutMapping("/{id}")
    public ApiResponse<QuestionResponse> update(@PathVariable Long id, @Valid @RequestBody QuestionRequest request) {
        return ApiResponse.ok(questionService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        questionService.delete(id);
        return ApiResponse.ok("Question deleted", null);
    }
}
