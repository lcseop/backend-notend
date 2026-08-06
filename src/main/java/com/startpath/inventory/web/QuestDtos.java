package com.startpath.inventory.web;

import com.startpath.inventory.domain.*;
import java.time.Instant;
import java.util.List;

public final class QuestDtos {
    private QuestDtos() {}

    public record QuestCompletionResponse(String questType, int rewardExperience, Instant completedAt) {
        public static QuestCompletionResponse from(QuestCompletion completion) {
            return new QuestCompletionResponse(completion.getQuestType().apiValue(), completion.getRewardExperience(), completion.getCompletedAt());
        }
    }

    public record QuestProgressResponse(
        int specLevel,
        int questExperience,
        int questBonusLevel,
        int finalLevel,
        List<QuestCompletionResponse> completions
    ) {}

    public record QuestVerificationResponse(
        String questType,
        boolean verified,
        boolean alreadyCompleted,
        int rewardExperience,
        double ocrScore,
        double visualScore,
        QuestProgressResponse progress
    ) {}
}
