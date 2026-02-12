package com.tsamaster.modules.exam.repository;

import com.tsamaster.modules.exam.entity.Exam;
import com.tsamaster.modules.common.enums.ExamStatus;
import com.tsamaster.modules.common.enums.ExamType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;

@Repository
public interface ExamRepository extends JpaRepository<Exam, Long> {
    Page<Exam> findByStatus(ExamStatus status, Pageable pageable);
    Page<Exam> findByStatusAndExamType(ExamStatus status, ExamType examType, Pageable pageable);
    Page<Exam> findByStatusAndPrice(ExamStatus status, BigDecimal price, Pageable pageable);
}
