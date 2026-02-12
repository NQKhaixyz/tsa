package com.tsamaster.modules.common.controller;

import com.tsamaster.modules.common.dto.*;
import com.tsamaster.modules.common.entity.Subject;
import com.tsamaster.modules.common.entity.Topic;
import com.tsamaster.modules.common.exception.BusinessException;
import com.tsamaster.modules.common.exception.ResourceNotFoundException;
import com.tsamaster.modules.common.repository.SubjectRepository;
import com.tsamaster.modules.common.repository.TopicRepository;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
@Tag(name = "Admin - Subjects & Topics")
public class AdminSubjectController {

    private final SubjectRepository subjectRepository;
    private final TopicRepository topicRepository;

    @PostMapping("/subjects")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<SubjectResponse> createSubject(@Valid @RequestBody CreateSubjectRequest request) {
        if (subjectRepository.existsByCode(request.getCode())) {
            throw new BusinessException("Subject code already exists");
        }
        Subject subject = Subject.builder()
            .name(request.getName())
            .code(request.getCode())
            .description(request.getDescription())
            .build();
        subject = subjectRepository.save(subject);
        return ApiResponse.ok("Subject created", SubjectResponse.builder()
            .id(subject.getId())
            .name(subject.getName())
            .code(subject.getCode())
            .description(subject.getDescription())
            .build());
    }

    @PostMapping("/topics")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<SubjectResponse.TopicResponse> createTopic(@Valid @RequestBody CreateTopicRequest request) {
        Subject subject = subjectRepository.findById(request.getSubjectId())
            .orElseThrow(() -> new ResourceNotFoundException("Subject not found"));
        if (topicRepository.existsByCode(request.getCode())) {
            throw new BusinessException("Topic code already exists");
        }
        Topic topic = Topic.builder()
            .name(request.getName())
            .code(request.getCode())
            .subject(subject)
            .description(request.getDescription())
            .build();
        topic = topicRepository.save(topic);
        return ApiResponse.ok("Topic created", SubjectResponse.TopicResponse.builder()
            .id(topic.getId())
            .name(topic.getName())
            .code(topic.getCode())
            .description(topic.getDescription())
            .build());
    }
}
