package com.tsamaster.modules.session.repository;

public interface SpeedByTopicProjection {
    String getTopicName();
    Double getAvgTimeSec();
    Double getAccuracy();
}
