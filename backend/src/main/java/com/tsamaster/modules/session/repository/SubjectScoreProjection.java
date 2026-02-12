package com.tsamaster.modules.session.repository;

public interface SubjectScoreProjection {
    String getSubjectName();
    Long getTotalCount();
    Long getCorrectCount();
}
