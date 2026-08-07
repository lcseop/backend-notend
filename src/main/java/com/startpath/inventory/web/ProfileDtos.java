package com.startpath.inventory.web;

import com.startpath.inventory.domain.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.List;

public final class ProfileDtos {
    private ProfileDtos() {}
    public record UpsertProfileRequest(@NotBlank @Size(max=30) String name, @NotBlank @Pattern(regexp="character-[1-5]") String characterKey,
        @Min(1) @Max(99) Integer grade, @Size(max=10000) String goals, @Size(max=10) List<@Valid ItemRequest> items) {}
    public record ItemRequest(@NotNull ItemType type, @NotBlank @Size(max=40) String title, @NotBlank @Size(max=60) String icon,
        @Min(0) @Max(99) int enhancement, @NotNull @Size(max=100000) String content, @Min(0) @Max(9) int slotOrder) {}
    public record ProfileResponse(Long id, String name, String characterKey, int grade, String goals, Instant updatedAt, List<ItemResponse> items,
                                  int specLevel, int questExperience, int questBonusLevel) {
        public ProfileResponse(Long id, String name, String characterKey, int grade, String goals, Instant updatedAt, List<ItemResponse> items) {
            this(id, name, characterKey, grade, goals, updatedAt, items, grade, 0, 0);
        }
        public static ProfileResponse from(Profile p) { return from(p, 0); }
        public static ProfileResponse from(Profile p, int questExperience) {
            int bonus = LevelPolicy.questBonusLevel(questExperience);
            return new ProfileResponse(p.getId(), p.getName(), p.getCharacterKey(), LevelPolicy.finalLevel(p.getGrade(), questExperience), p.getGoals(), p.getUpdatedAt(),
                p.getItems().stream().map(ItemResponse::from).toList(), p.getGrade(), questExperience, bonus);
        }
    }
    public record ItemResponse(Long id, ItemType type, String title, String icon, int enhancement, String content, int slotOrder) {
        static ItemResponse from(InventoryItem i) { return new ItemResponse(i.getId(), i.getType(), i.getTitle(), i.getIcon(), i.getEnhancement(), i.getContent(), i.getSlotOrder()); }
    }
}
