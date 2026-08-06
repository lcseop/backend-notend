package com.startpath.inventory.web;

import com.startpath.inventory.domain.CoverLetter;
import com.startpath.inventory.domain.CoverLetterSection;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.List;

public final class CoverLetterDtos {
    private CoverLetterDtos() {}

    public record UpsertCoverLetterRequest(
        @NotBlank @Size(max = 100) String title,
        @NotNull @Size(max = 20) List<@Valid SectionRequest> sections
    ) {}

    public record SectionRequest(
        @NotBlank @Size(max = 200) String prompt,
        @NotNull @Size(max = 20000) String content,
        @Min(0) @Max(19) int sortOrder
    ) {}

    public record CoverLetterResponse(
        Long id,
        String title,
        Instant updatedAt,
        List<SectionResponse> sections
    ) {
        public static CoverLetterResponse from(CoverLetter coverLetter) {
            return new CoverLetterResponse(
                coverLetter.getId(),
                coverLetter.getTitle(),
                coverLetter.getUpdatedAt(),
                coverLetter.getSections().stream().map(SectionResponse::from).toList());
        }
    }

    public record SectionResponse(Long id, String prompt, String content, int sortOrder) {
        static SectionResponse from(CoverLetterSection section) {
            return new SectionResponse(section.getId(), section.getPrompt(), section.getContent(), section.getSortOrder());
        }
    }
}
