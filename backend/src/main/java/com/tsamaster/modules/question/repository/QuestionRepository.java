package com.tsamaster.modules.question.repository;

import com.tsamaster.modules.question.entity.Question;
import com.tsamaster.modules.common.enums.QuestionType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuestionRepository extends JpaRepository<Question, Long> {
    Page<Question> findByTopicId(Long topicId, Pageable pageable);
    List<Question> findByTopicIdIn(List<Long> topicIds);
    long countByTopicId(Long topicId);
    
    @Query("SELECT q FROM Question q WHERE " +
           "(:topicId IS NULL OR q.topic.id = :topicId) AND " +
           "(:type IS NULL OR q.type = :type) AND " +
           "(:difficulty IS NULL OR q.difficultyLevel = :difficulty)")
    Page<Question> findByFilters(@Param("topicId") Long topicId,
                                  @Param("type") QuestionType type,
                                  @Param("difficulty") Integer difficulty,
                                  Pageable pageable);
}
