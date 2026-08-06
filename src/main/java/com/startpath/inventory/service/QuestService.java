package com.startpath.inventory.service;

import com.startpath.inventory.domain.*;
import com.startpath.inventory.repository.QuestCompletionRepository;
import com.startpath.inventory.web.QuestDtos.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import java.security.Principal;
import java.util.List;

@Service
public class QuestService {
    public static final int EXPERIENCE_PER_BONUS_LEVEL = 100;
    private final ProfileService profiles;
    private final QuestCompletionRepository completions;
    private final QuestProofVerifier verifier;

    public QuestService(ProfileService profiles, QuestCompletionRepository completions, QuestProofVerifier verifier) {
        this.profiles = profiles;
        this.completions = completions;
        this.verifier = verifier;
    }

    @Transactional(readOnly = true)
    public QuestProgressResponse progress(Principal principal) {
        return progress(profiles.requireProfile(principal));
    }

    @Transactional
    public QuestVerificationResponse verify(Principal principal, String questTypeValue, MultipartFile proof) {
        Profile profile = profiles.requireProfile(principal);
        QuestType questType = QuestType.fromApiValue(questTypeValue);
        var existing = completions.findByProfileIdAndQuestType(profile.getId(), questType);
        if (existing.isPresent()) return response(existing.get(), true, profile);

        QuestProofVerifier.VerificationResult result = verifier.verify(questType, proof);
        if (completions.existsByProofSha256(result.sha256())) {
            throw new DuplicateProofException("이미 다른 퀘스트 인증에 사용된 이미지입니다.");
        }

        QuestCompletion completion = new QuestCompletion(profile, questType, result.sha256(), result.ocrScore(), result.visualScore());
        completions.saveAndFlush(completion);
        return response(completion, false, profile);
    }

    private QuestVerificationResponse response(QuestCompletion completion, boolean alreadyCompleted, Profile profile) {
        return new QuestVerificationResponse(
            completion.getQuestType().apiValue(), true, alreadyCompleted,
            alreadyCompleted ? 0 : completion.getRewardExperience(),
            completion.getOcrScore(), completion.getVisualScore(), progress(profile));
    }

    private QuestProgressResponse progress(Profile profile) {
        List<QuestCompletionResponse> completed = completions.findAllByProfileIdOrderByCompletedAtAsc(profile.getId()).stream()
            .map(QuestCompletionResponse::from).toList();
        int experience = completed.stream().mapToInt(QuestCompletionResponse::rewardExperience).sum();
        int bonus = experience / EXPERIENCE_PER_BONUS_LEVEL;
        return new QuestProgressResponse(profile.getGrade(), experience, bonus, Math.min(99, profile.getGrade() + bonus), completed);
    }
}
