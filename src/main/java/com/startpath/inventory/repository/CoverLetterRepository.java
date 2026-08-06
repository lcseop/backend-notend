package com.startpath.inventory.repository;

import com.startpath.inventory.domain.CoverLetter;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CoverLetterRepository extends JpaRepository<CoverLetter, Long> {
    @EntityGraph(attributePaths = "sections") Optional<CoverLetter> findByProfileId(Long profileId);
}
