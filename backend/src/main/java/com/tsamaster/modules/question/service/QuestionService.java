package com.tsamaster.modules.question.service;

import com.tsamaster.modules.common.entity.Topic;
import com.tsamaster.modules.common.enums.QuestionType;
import com.tsamaster.modules.common.exception.ResourceNotFoundException;
import com.tsamaster.modules.common.repository.TopicRepository;
import com.tsamaster.modules.question.dto.QuestionRequest;
import com.tsamaster.modules.question.dto.QuestionResponse;
import com.tsamaster.modules.question.entity.Question;
import com.tsamaster.modules.question.mapper.QuestionMapper;
import com.tsamaster.modules.question.repository.QuestionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class QuestionService {

    private final QuestionRepository questionRepository;
    private final TopicRepository topicRepository;
    private final QuestionMapper questionMapper;

    @Transactional
    public QuestionResponse create(QuestionRequest request) {
        Topic topic = topicRepository.findById(request.getTopicId())
                .orElseThrow(() -> new ResourceNotFoundException("Topic not found"));

        Question question = Question.builder()
                .content(request.getContent())
                .type(QuestionType.valueOf(request.getType()))
                .difficultyLevel(request.getDifficultyLevel())
                .options(request.getOptions())
                .correctAnswer(request.getCorrectAnswer())
                .explanation(request.getExplanation())
                .imageUrl(request.getImageUrl())
                .topic(topic)
                .build();

        question = questionRepository.save(question);
        return questionMapper.toResponse(question);
    }

    @Transactional(readOnly = true)
    public Page<QuestionResponse> findAll(Long topicId, Pageable pageable) {
        Page<Question> questions;
        if (topicId != null) {
            questions = questionRepository.findByTopicId(topicId, pageable);
        } else {
            questions = questionRepository.findAll(pageable);
        }
        return questions.map(questionMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public QuestionResponse findById(Long id) {
        Question question = questionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Question not found"));
        return questionMapper.toResponse(question);
    }

    @Transactional
    public QuestionResponse update(Long id, QuestionRequest request) {
        Question question = questionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Question not found"));

        Topic topic = topicRepository.findById(request.getTopicId())
                .orElseThrow(() -> new ResourceNotFoundException("Topic not found"));

        question.setContent(request.getContent());
        question.setType(QuestionType.valueOf(request.getType()));
        question.setDifficultyLevel(request.getDifficultyLevel());
        question.setOptions(request.getOptions());
        question.setCorrectAnswer(request.getCorrectAnswer());
        question.setExplanation(request.getExplanation());
        question.setImageUrl(request.getImageUrl());
        question.setTopic(topic);

        question = questionRepository.save(question);
        return questionMapper.toResponse(question);
    }

    @Transactional
    public void delete(Long id) {
        if (!questionRepository.existsById(id)) {
            throw new ResourceNotFoundException("Question not found");
        }
        questionRepository.deleteById(id);
    }
}
