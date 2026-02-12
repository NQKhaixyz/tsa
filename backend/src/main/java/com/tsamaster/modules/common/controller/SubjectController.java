package com.tsamaster.modules.common.controller;

import com.tsamaster.modules.common.dto.ApiResponse;
import com.tsamaster.modules.common.entity.Subject;
import com.tsamaster.modules.common.entity.Topic;
import com.tsamaster.modules.common.repository.SubjectRepository;
import com.tsamaster.modules.common.repository.TopicRepository;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequiredArgsConstructor
@Tag(name = "Subjects & Topics")
public class SubjectController {

    private final SubjectRepository subjectRepository;
    private final TopicRepository topicRepository;

    @GetMapping("/api/v1/subjects")
    public ApiResponse<List<Subject>> getAllSubjects() {
        return ApiResponse.ok(subjectRepository.findAll());
    }

    @PostMapping("/api/v1/admin/subjects")
    public ApiResponse<Subject> createSubject(@RequestBody Subject subject) {
        return ApiResponse.ok("Subject created", subjectRepository.save(subject));
    }

    @PostMapping("/api/v1/admin/topics")
    public ApiResponse<Topic> createTopic(@RequestBody Topic topic) {
        return ApiResponse.ok("Topic created", topicRepository.save(topic));
    }

    @GetMapping("/api/v1/subjects/{subjectId}/topics")
    public ApiResponse<List<Topic>> getTopicsBySubject(@PathVariable Long subjectId) {
        return ApiResponse.ok(topicRepository.findBySubjectId(subjectId));
    }
}
