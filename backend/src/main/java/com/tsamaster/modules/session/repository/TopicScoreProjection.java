package com.tsamaster.modules.session.repository;

public interface TopicScoreProjection {
    String getTopicName();
    String getSubjectName();
    Long getTotalCount();
    Long getCorrectCount();
    Double getAvgTimeSec();
}
