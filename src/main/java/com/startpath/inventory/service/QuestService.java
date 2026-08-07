package com.startpath.inventory.service;

import com.startpath.inventory.domain.*;
import com.startpath.inventory.repository.QuestCompletionRepository;
import com.startpath.inventory.web.QuestDtos.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.multipart.MultipartFile;
import java.security.Principal;
import java.util.List;

@Service
public class QuestService {
    private final ProfileService profiles;
    private final QuestCompletionRepository completions;
    private final QuestProofVerifier verifier;
    private final TransactionTemplate transaction;

    public QuestService(ProfileService profiles, QuestCompletionRepository completions, QuestProofVerifier verifier,
                        PlatformTransactionManager transactionManager) {
        this.profiles = profiles;
        this.completions = completions;
        this.verifier = verifier;
        this.transaction = new TransactionTemplate(transactionManager);
    }

    @Transactional(readOnly = true)
    public QuestProgressResponse progress(Principal principal) {
        return progress(profiles.requireProfile(principal));
    }

    public QuestVerificationResponse verify(Principal principal, String questTypeValue, MultipartFile proof) {
        Profile profile = profiles.requireProfile(principal);
        QuestType questType = QuestType.fromApiValue(questTypeValue);
        var existing = completions.findByProfileIdAndQuestType(profile.getId(), questType);
        if (existing.isPresent()) return response(existing.get(), true, profile);

        QuestProofVerifier.VerificationResult result = verifier.verify(questType, proof);
        PersistedQuest persisted = transaction.execute(status -> persist(profile, questType, result));
        if (persisted == null) throw new IllegalStateException("퀘스트 완료 정보를 저장하지 못했습니다.");
        return response(persisted.completion(), persisted.alreadyCompleted(), profile);
    }

    private PersistedQuest persist(Profile profile, QuestType questType, QuestProofVerifier.VerificationResult result) {
        var existing = completions.findByProfileIdAndQuestType(profile.getId(), questType);
        if (existing.isPresent()) return new PersistedQuest(existing.get(), true);
        if (completions.existsByProofSha256(result.sha256())) {
            throw new DuplicateProofException("이미 다른 퀘스트 인증에 사용된 이미지입니다.");
        }
        QuestCompletion completion = new QuestCompletion(profile, questType, result.sha256(), result.ocrScore(), result.visualScore());
        return new PersistedQuest(completions.saveAndFlush(completion), false);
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
        int bonus = LevelPolicy.questBonusLevel(experience);
        return new QuestProgressResponse(profile.getGrade(), experience, bonus, LevelPolicy.finalLevel(profile.getGrade(), experience), completed);
    }

    private record PersistedQuest(QuestCompletion completion, boolean alreadyCompleted) {}
}
