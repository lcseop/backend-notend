package com.startpath.inventory.service;

import com.startpath.inventory.domain.CoverLetter;
import com.startpath.inventory.domain.CoverLetterSection;
import com.startpath.inventory.domain.Profile;
import com.startpath.inventory.repository.CoverLetterRepository;
import com.startpath.inventory.web.CoverLetterDtos.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.security.Principal;
import java.util.*;

@Service
public class CoverLetterService {
    private final CoverLetterRepository coverLetters;
    private final ProfileService profiles;

    public CoverLetterService(CoverLetterRepository coverLetters, ProfileService profiles) {
        this.coverLetters = coverLetters;
        this.profiles = profiles;
    }

    @Transactional(readOnly = true)
    public Optional<CoverLetterResponse> find(Principal principal) {
        Profile profile = profiles.requireProfile(principal);
        return coverLetters.findByProfileId(profile.getId()).map(CoverLetterResponse::from);
    }

    @Transactional
    public CoverLetterResponse save(Principal principal, UpsertCoverLetterRequest request) {
        Profile profile = profiles.requireProfile(principal);
        Optional<CoverLetter> existing = coverLetters.findByProfileId(profile.getId());
        CoverLetter coverLetter = existing.orElseGet(() -> new CoverLetter(profile));
        validateOrders(request.sections());
        List<CoverLetterSection> replacements = request.sections().stream()
            .sorted(Comparator.comparingInt(SectionRequest::sortOrder))
            .map(section -> new CoverLetterSection(section.prompt(), section.content(), section.sortOrder()))
            .toList();

        if (existing.isPresent()) {
            coverLetter.update(request.title(), List.of());
            coverLetters.flush();
        }
        coverLetter.update(request.title(), replacements);
        return CoverLetterResponse.from(coverLetters.save(coverLetter));
    }

    private void validateOrders(List<SectionRequest> sections) {
        if (sections.stream().map(SectionRequest::sortOrder).distinct().count() != sections.size()) {
            throw new IllegalArgumentException("자기소개서 문항 순서가 중복되었습니다.");
        }
    }
}
