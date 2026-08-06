package com.startpath.inventory.repository;

import com.startpath.inventory.domain.QuestCompletion;
import com.startpath.inventory.domain.QuestType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.*;

public interface QuestCompletionRepository extends JpaRepository<QuestCompletion, Long> {
    Optional<QuestCompletion> findByProfileIdAndQuestType(Long profileId, QuestType questType);
    boolean existsByProofSha256(String proofSha256);
    List<QuestCompletion> findAllByProfileIdOrderByCompletedAtAsc(Long profileId);

    @Query("select coalesce(sum(q.rewardExperience), 0) from QuestCompletion q where q.profile.id = :profileId")
    int totalExperienceByProfileId(Long profileId);
}
