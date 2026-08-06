package com.startpath.inventory;

import com.startpath.inventory.domain.InventoryItem;
import com.startpath.inventory.domain.Profile;
import com.startpath.inventory.repository.MemberRepository;
import com.startpath.inventory.repository.ProfileRepository;
import com.startpath.inventory.repository.CoverLetterRepository;
import com.startpath.inventory.repository.QuestCompletionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.context.WebApplicationContext;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.setup.MockMvcBuilders.webAppContextSetup;

@SpringBootTest
class ProfileApiIntegrationTests {
    @Autowired WebApplicationContext context;
    @Autowired MemberRepository members;
    @Autowired ProfileRepository profiles;
    @Autowired CoverLetterRepository coverLetters;
    @Autowired QuestCompletionRepository questCompletions;

    private MockMvc mvc;

    @BeforeEach
    void setUp() {
        questCompletions.deleteAll();
        coverLetters.deleteAll();
        profiles.deleteAll();
        members.deleteAll();
        mvc = webAppContextSetup(context).apply(springSecurity()).build();
    }

    @Test
    void putPersistsAllFieldsAndGetReturnsSameProfileForStablePrincipal() throws Exception {
        OAuth2AuthenticationToken firstLogin = oauth("google", Map.of(
            "sub", "google-user-123",
            "email", "player@example.com"
        ), "sub");

        String request = """
            {
              "name": "테스터",
              "characterKey": "character-1",
              "grade": 7,
              "goals": "백엔드 개발자로 성장하기",
              "items": [
                {
                  "type": "EDUCATION",
                  "title": "학력",
                  "icon": "weapon",
                  "enhancement": 3,
                  "content": "컴퓨터공학 전공",
                  "slotOrder": 0
                },
                {
                  "type": "CUSTOM",
                  "title": "커스텀5",
                  "icon": "legendary_custom_shield",
                  "enhancement": 5,
                  "content": "팀 프로젝트 수상",
                  "slotOrder": 9
                }
              ]
            }
            """;

        mvc.perform(put("/api/profile")
                .with(authentication(firstLogin))
                .contentType(MediaType.APPLICATION_JSON)
                .content(request))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.goals").value("백엔드 개발자로 성장하기"))
            .andExpect(jsonPath("$.items[0].icon").value("weapon"))
            .andExpect(jsonPath("$.items[0].enhancement").value(3))
            .andExpect(jsonPath("$.items[0].content").value("컴퓨터공학 전공"))
            .andExpect(jsonPath("$.items[1].title").value("커스텀5"))
            .andExpect(jsonPath("$.items[1].icon").value("legendary_custom_shield"));

        Profile stored = profiles.findByMemberId(members.findByProviderAndProviderId("google", "google-user-123").orElseThrow().getId()).orElseThrow();
        assertThat(stored.getGoals()).isEqualTo("백엔드 개발자로 성장하기");
        assertThat(stored.getItems()).extracting(InventoryItem::getIcon)
            .containsExactly("weapon", "legendary_custom_shield");
        assertThat(stored.getItems()).extracting(InventoryItem::getEnhancement).containsExactly(3, 5);
        assertThat(stored.getItems()).extracting(InventoryItem::getContent)
            .containsExactly("컴퓨터공학 전공", "팀 프로젝트 수상");

        OAuth2AuthenticationToken refreshedSession = oauth("google", Map.of(
            "sub", "google-user-123",
            "email", "player@example.com",
            "name", "변경될 수 있는 표시 이름"
        ), "sub");

        mvc.perform(get("/api/profile").with(authentication(refreshedSession)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.id").value(stored.getId()))
            .andExpect(jsonPath("$.goals").value("백엔드 개발자로 성장하기"))
            .andExpect(jsonPath("$.items[1].icon").value("legendary_custom_shield"));

        String replacementRequest = """
            {
              "name": "테스터",
              "characterKey": "character-1",
              "grade": 2,
              "goals": "두 번째 저장도 유지하기",
              "items": [
                {
                  "type": "EDUCATION",
                  "title": "수정된 학력",
                  "icon": "medal",
                  "enhancement": 1,
                  "content": "수정된 표 데이터",
                  "slotOrder": 0
                },
                {
                  "type": "CUSTOM",
                  "title": "수정된 커스텀5",
                  "icon": "star",
                  "enhancement": 2,
                  "content": "수정된 아이콘과 이름",
                  "slotOrder": 9
                }
              ]
            }
            """;

        mvc.perform(put("/api/profile")
                .with(authentication(refreshedSession))
                .contentType(MediaType.APPLICATION_JSON)
                .content(replacementRequest))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.goals").value("두 번째 저장도 유지하기"))
            .andExpect(jsonPath("$.items[0].title").value("수정된 학력"))
            .andExpect(jsonPath("$.items[0].icon").value("medal"))
            .andExpect(jsonPath("$.items[1].title").value("수정된 커스텀5"))
            .andExpect(jsonPath("$.items[1].icon").value("star"));

        Long memberId = members.findByProviderAndProviderId("google", "google-user-123").orElseThrow().getId();
        assertThat(profiles.findByMemberId(memberId).orElseThrow().getItems()).hasSize(2);

        assertThat(members.count()).isOne();
        assertThat(profiles.count()).isOne();
    }

    @Test
    void providerSpecificStableIdsDoNotCreateDuplicateMembers() throws Exception {
        assertStableMember("google", Map.of("sub", "g-100", "email", "g@example.com"), "sub");
        assertStableMember("kakao", Map.of("id", 200L, "kakao_account", Map.of("email", "k@example.com")), "id");
        assertStableMember("naver", Map.of("response", Map.of("id", "n-300", "email", "n@example.com")), "response");
        assertThat(members.count()).isEqualTo(3);
    }

    @Test
    void unauthenticatedApiRequestReturnsUnauthorizedWithoutLoginRedirect() throws Exception {
        mvc.perform(get("/api/profile"))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.message").value("OAuth 로그인이 필요합니다."));
    }

    @Test
    void invalidRequestReturnsReadableBadRequestMessage() throws Exception {
        OAuth2AuthenticationToken login = oauth("google", Map.of(
            "sub", "validation-user",
            "email", "validation@example.com"
        ), "sub");

        mvc.perform(put("/api/profile")
                .with(authentication(login))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "name": "",
                      "characterKey": "character-9",
                      "grade": 0,
                      "goals": "",
                      "items": []
                    }
                    """))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.message").isNotEmpty());
    }

    @Test
    void exportWithoutProfileReturnsNotFound() throws Exception {
        OAuth2AuthenticationToken login = oauth("google", Map.of(
            "sub", "no-profile-user",
            "email", "none@example.com"
        ), "sub");

        mvc.perform(get("/api/profile/export").with(authentication(login)))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.message").value("저장된 프로필이 없습니다."));
    }

    @Test
    void coverLetterCanBeSavedAndResumeAndCoverLetterCanBeDownloaded() throws Exception {
        OAuth2AuthenticationToken login = oauth("google", Map.of(
            "sub", "document-user",
            "email", "document@example.com"
        ), "sub");

        mvc.perform(put("/api/profile")
                .with(authentication(login))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "name": "문서 테스터",
                      "characterKey": "character-2",
                      "grade": 4,
                      "goals": "[\\\"안정적인 서비스를 만드는 개발자\\\"]",
                      "items": [{
                        "type": "EDUCATION",
                        "title": "학력",
                        "icon": "weapon",
                        "enhancement": 1,
                        "content": "{\\\"version\\\":2,\\\"columns\\\":[{\\\"key\\\":\\\"school\\\",\\\"label\\\":\\\"학교명\\\",\\\"type\\\":\\\"text\\\"}],\\\"rows\\\":[{\\\"school\\\":\\\"테스트대학교\\\"}]}",
                        "slotOrder": 0
                      }]
                    }
                    """))
            .andExpect(status().isOk());

        mvc.perform(put("/api/cover-letter")
                .with(authentication(login))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "title": "백엔드 개발자 자기소개서",
                      "sections": [
                        {"prompt":"지원 동기","content":"사용자에게 안정적인 서비스를 제공하고 싶습니다.","sortOrder":0},
                        {"prompt":"직무 역량","content":"Spring Boot와 PostgreSQL을 활용할 수 있습니다.","sortOrder":1}
                      ]
                    }
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.title").value("백엔드 개발자 자기소개서"))
            .andExpect(jsonPath("$.sections[1].prompt").value("직무 역량"));

        mvc.perform(get("/api/cover-letter").with(authentication(login)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.sections.length()").value(2));

        byte[] resumeDocx = mvc.perform(get("/api/documents/resume.docx").with(authentication(login)))
            .andExpect(status().isOk())
            .andExpect(result -> assertThat(result.getResponse().getContentType()).contains("wordprocessingml.document"))
            .andReturn().getResponse().getContentAsByteArray();
        assertThat(resumeDocx).startsWith((byte) 0x50, (byte) 0x4b);

        byte[] resumePdf = mvc.perform(get("/api/documents/resume.pdf").with(authentication(login)))
            .andExpect(status().isOk())
            .andReturn().getResponse().getContentAsByteArray();
        assertThat(new String(resumePdf, 0, 4)).isEqualTo("%PDF");

        byte[] coverLetterDocx = mvc.perform(get("/api/documents/cover-letter.docx").with(authentication(login)))
            .andExpect(status().isOk())
            .andReturn().getResponse().getContentAsByteArray();
        assertThat(coverLetterDocx).startsWith((byte) 0x50, (byte) 0x4b);

        byte[] coverLetterPdf = mvc.perform(get("/api/documents/cover-letter.pdf").with(authentication(login)))
            .andExpect(status().isOk())
            .andExpect(result -> assertThat(result.getResponse().getContentType()).isEqualTo("application/pdf"))
            .andReturn().getResponse().getContentAsByteArray();
        assertThat(new String(coverLetterPdf, 0, 4)).isEqualTo("%PDF");
    }

    private void assertStableMember(String provider, Map<String, Object> attributes, String nameKey) throws Exception {
        mvc.perform(get("/api/profile").with(authentication(oauth(provider, attributes, nameKey))))
            .andExpect(status().isNotFound());
        mvc.perform(get("/api/profile").with(authentication(oauth(provider, attributes, nameKey))))
            .andExpect(status().isNotFound());
        assertThat(members.findAll().stream().filter(m -> m.getProvider().equals(provider))).hasSize(1);
    }

    private OAuth2AuthenticationToken oauth(String provider, Map<String, Object> attributes, String nameKey) {
        var authorities = List.of(new SimpleGrantedAuthority("ROLE_USER"));
        var user = new DefaultOAuth2User(authorities, attributes, nameKey);
        return new OAuth2AuthenticationToken(user, authorities, provider);
    }
}
