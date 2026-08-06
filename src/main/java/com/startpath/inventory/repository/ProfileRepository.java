package com.startpath.inventory.repository;

import com.startpath.inventory.domain.Profile;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ProfileRepository extends JpaRepository<Profile, Long> {
    @EntityGraph(attributePaths = "items") Optional<Profile> findByMemberId(Long memberId);
}
