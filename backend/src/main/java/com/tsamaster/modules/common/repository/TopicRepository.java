package com.tsamaster.modules.common.repository;

import com.tsamaster.modules.common.entity.Topic;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TopicRepository extends JpaRepository<Topic, Long> {
    List<Topic> findBySubjectId(Long subjectId);
    Optional<Topic> findByCode(String code);
    boolean existsByCode(String code);
}
