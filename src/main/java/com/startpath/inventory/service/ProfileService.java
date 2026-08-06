package com.startpath.inventory.service;

import com.startpath.inventory.domain.*;
import com.startpath.inventory.repository.*;
import com.startpath.inventory.web.ProfileDtos.*;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.security.Principal;
import java.util.*;

@Service
public class ProfileService {
    private final MemberRepository members; private final ProfileRepository profiles; private final QuestCompletionRepository quests;
    public ProfileService(MemberRepository members, ProfileRepository profiles, QuestCompletionRepository quests) {
        this.members = members; this.profiles = profiles; this.quests = quests;
    }

    @Transactional
    public Optional<ProfileResponse> find(Principal principal) {
        return profiles.findByMemberId(member(principal).getId()).map(this::response);
    }

    @Transactional
    public Profile requireProfile(Principal principal) {
        return profiles.findByMemberId(member(principal).getId())
            .orElseThrow(() -> new NoSuchElementException("저장된 프로필이 없습니다."));
    }

    @Transactional
    public ProfileResponse save(Principal principal, UpsertProfileRequest request) {
        Member member = member(principal);
        Optional<Profile> existingProfile = profiles.findByMemberId(member.getId());
        Profile profile = existingProfile.orElseGet(() -> new Profile(member, request.name(), request.characterKey()));
        Integer specLevel = request.items() == null ? request.grade() : calculateSpecLevel(request.items());
        profile.update(request.name(), request.characterKey(), specLevel, request.goals());
        if (request.items() != null) {
            validateSlots(request.items());
            List<InventoryItem> replacements = request.items().stream()
                .map(i -> new InventoryItem(i.type(), i.title(), i.icon(), i.enhancement(), i.content(), i.slotOrder()))
                .toList();

            // The slot key is unique per profile. Flush orphan deletions before inserting
            // replacement rows so PostgreSQL never sees the old and new slot together.
            if (existingProfile.isPresent()) {
                profile.replaceItems(List.of());
                profiles.flush();
            }
            profile.replaceItems(replacements);
        }
        return response(profiles.save(profile));
    }

    private void validateSlots(List<ItemRequest> items) {
        if (items.stream().map(ItemRequest::slotOrder).distinct().count() != items.size()) throw new IllegalArgumentException("인벤토리 슬롯 번호가 중복되었습니다.");
        long customCount = items.stream().filter(i -> i.type() == ItemType.CUSTOM).count();
        if (customCount > 5) throw new IllegalArgumentException("커스텀 슬롯은 최대 5개입니다.");
    }

    private int calculateSpecLevel(List<ItemRequest> items) {
        long enhancementTotal = items.stream().mapToLong(ItemRequest::enhancement).sum();
        return (int) Math.min(99, Math.max(1, enhancementTotal + 1));
    }

    private ProfileResponse response(Profile profile) {
        int experience = profile.getId() == null ? 0 : quests.totalExperienceByProfileId(profile.getId());
        return ProfileResponse.from(profile, experience);
    }

    private Member member(Principal principal) {
        if (!(principal instanceof OAuth2AuthenticationToken token)) throw new IllegalStateException("OAuth 로그인이 필요합니다.");
        String provider = token.getAuthorizedClientRegistrationId();
        Map<String,Object> a = token.getPrincipal().getAttributes();
        String providerId = extractProviderId(provider, a, token.getName());
        String email = extractEmail(provider, a).orElse(provider + ":" + providerId);
        return members.findByProviderAndProviderId(provider, providerId).orElseGet(() -> members.save(new Member(provider, providerId, email)));
    }

    @SuppressWarnings("unchecked")
    private Optional<String> extractEmail(String provider, Map<String,Object> a) {
        if ("kakao".equals(provider) && a.get("kakao_account") instanceof Map<?,?> account) return Optional.ofNullable((String) account.get("email"));
        if ("naver".equals(provider) && a.get("response") instanceof Map<?,?> response) return Optional.ofNullable((String) response.get("email"));
        return Optional.ofNullable((String) a.get("email"));
    }

    private String extractProviderId(String provider, Map<String,Object> attributes, String fallback) {
        if ("naver".equals(provider) && attributes.get("response") instanceof Map<?,?> response) {
            return String.valueOf(response.containsKey("id") ? response.get("id") : fallback);
        }
        return String.valueOf(attributes.getOrDefault("sub", attributes.getOrDefault("id", fallback)));
    }
}
