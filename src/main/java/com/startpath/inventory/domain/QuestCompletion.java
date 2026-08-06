package com.startpath.inventory.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "quest_completions", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"profile_id", "quest_type"}),
    @UniqueConstraint(columnNames = "proof_sha256")
})
public class QuestCompletion {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(optional = false, fetch = FetchType.LAZY) @JoinColumn(name = "profile_id") private Profile profile;
    @Enumerated(EnumType.STRING) @Column(name = "quest_type", nullable = false, length = 30) private QuestType questType;
    @Column(name = "proof_sha256", nullable = false, length = 64) private String proofSha256;
    @Column(name = "reward_experience", nullable = false) private int rewardExperience;
    @Column(name = "ocr_score", nullable = false) private double ocrScore;
    @Column(name = "visual_score", nullable = false) private double visualScore;
    @Column(name = "completed_at", nullable = false) private Instant completedAt = Instant.now();

    protected QuestCompletion() {}

    public QuestCompletion(Profile profile, QuestType questType, String proofSha256, double ocrScore, double visualScore) {
        this.profile = profile;
        this.questType = questType;
        this.proofSha256 = proofSha256;
        this.rewardExperience = questType.rewardExperience();
        this.ocrScore = ocrScore;
        this.visualScore = visualScore;
    }

    public Long getId() { return id; }
    public QuestType getQuestType() { return questType; }
    public int getRewardExperience() { return rewardExperience; }
    public double getOcrScore() { return ocrScore; }
    public double getVisualScore() { return visualScore; }
    public Instant getCompletedAt() { return completedAt; }
}
