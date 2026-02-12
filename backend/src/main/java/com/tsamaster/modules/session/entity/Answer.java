package com.tsamaster.modules.session.entity;

import com.tsamaster.modules.common.entity.BaseEntity;
import com.tsamaster.modules.question.entity.Question;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "answers", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"session_id", "question_id"})
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Answer extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_id", nullable = false)
    private TestSession session;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "question_id", nullable = false)
    private Question question;

    @Column(name = "user_answer")
    private String userAnswer;

    @Column(name = "is_correct")
    private Boolean isCorrect;

    @Column(name = "time_spent_sec")
    private Integer timeSpentSec;
}
