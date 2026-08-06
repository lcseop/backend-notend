package com.startpath.inventory.domain;

import java.util.Arrays;

public enum QuestType {
    RESUME("resume", 100),
    JOB_SEARCH("job-search", 100),
    MOCK_INTERVIEW("mock-interview", 100);

    private final String apiValue;
    private final int rewardExperience;

    QuestType(String apiValue, int rewardExperience) {
        this.apiValue = apiValue;
        this.rewardExperience = rewardExperience;
    }

    public String apiValue() { return apiValue; }
    public int rewardExperience() { return rewardExperience; }

    public static QuestType fromApiValue(String value) {
        return Arrays.stream(values())
            .filter(type -> type.apiValue.equals(value))
            .findFirst()
            .orElseThrow(() -> new IllegalArgumentException("지원하지 않는 퀘스트 종류입니다."));
    }
}
