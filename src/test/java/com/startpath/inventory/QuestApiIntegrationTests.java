package com.startpath.inventory;

import com.startpath.inventory.repository.*;
import com.startpath.inventory.service.OcrClient;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.*;
import org.springframework.context.annotation.*;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.test.context.ContextConfiguration;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.context.WebApplicationContext;
import java.nio.file.*;
import java.util.*;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.springframework.test.web.servlet.setup.MockMvcBuilders.webAppContextSetup;

@SpringBootTest
@ContextConfiguration(classes = {InventoryResumeApplication.class, QuestApiIntegrationTests.OcrTestConfiguration.class})
class QuestApiIntegrationTests {
    @Autowired WebApplicationContext context;
    @Autowired QuestCompletionRepository quests;
    @Autowired CoverLetterRepository coverLetters;
    @Autowired ProfileRepository profiles;
    @Autowired MemberRepository members;
    private MockMvc mvc;

    @BeforeEach
    void setUp() {
        quests.deleteAll(); coverLetters.deleteAll(); profiles.deleteAll(); members.deleteAll();
        mvc = webAppContextSetup(context).apply(springSecurity()).build();
    }

    @Test
    void verifiedQuestIsPersistedRewardedOnceAndIncludedInFinalLevel() throws Exception {
        OAuth2AuthenticationToken login = oauth("quest-user");
        mvc.perform(put("/api/profile").with(authentication(login)).contentType(MediaType.APPLICATION_JSON).content("""
            {"name":"퀘스트 테스터","characterKey":"character-1","grade":4,"goals":"","items":[
              {"type":"CUSTOM","title":"프로젝트","icon":"badge","enhancement":3,"content":"프로젝트 3건","slotOrder":5}
            ]}
            """)).andExpect(status().isOk());

        byte[] sample = Files.readAllBytes(Path.of("src/main/resources/img/이력서 샘플.png"));
        MockMultipartFile proof = new MockMultipartFile("proof", "resume.png", "image/png", sample);

        mvc.perform(multipart("/api/quests/verify").file(proof).param("questType", "resume").with(authentication(login)))
            .andExpect(status().isOk()).andExpect(jsonPath("$.verified").value(true))
            .andExpect(jsonPath("$.alreadyCompleted").value(false)).andExpect(jsonPath("$.rewardExperience").value(100))
            .andExpect(jsonPath("$.progress.specLevel").value(4)).andExpect(jsonPath("$.progress.finalLevel").value(5));

        mvc.perform(multipart("/api/quests/verify").file(proof).param("questType", "resume").with(authentication(login)))
            .andExpect(status().isOk()).andExpect(jsonPath("$.alreadyCompleted").value(true))
            .andExpect(jsonPath("$.rewardExperience").value(0)).andExpect(jsonPath("$.progress.questExperience").value(100));

        mvc.perform(get("/api/quests").with(authentication(login)))
            .andExpect(status().isOk()).andExpect(jsonPath("$.completions.length()").value(1))
            .andExpect(jsonPath("$.finalLevel").value(5));

        mvc.perform(get("/api/profile").with(authentication(login)))
            .andExpect(status().isOk()).andExpect(jsonPath("$.grade").value(5))
            .andExpect(jsonPath("$.specLevel").value(4)).andExpect(jsonPath("$.questBonusLevel").value(1));

        mvc.perform(put("/api/profile").with(authentication(login)).contentType(MediaType.APPLICATION_JSON).content("""
            {"name":"퀘스트 테스터","characterKey":"character-1","grade":5,"goals":"","items":[
              {"type":"CUSTOM","title":"프로젝트","icon":"badge","enhancement":3,"content":"프로젝트 3건","slotOrder":5}
            ]}
            """)).andExpect(status().isOk())
            .andExpect(jsonPath("$.grade").value(5))
            .andExpect(jsonPath("$.specLevel").value(4));
    }

    private OAuth2AuthenticationToken oauth(String id) {
        var authorities = List.of(new SimpleGrantedAuthority("ROLE_USER"));
        var user = new DefaultOAuth2User(authorities, Map.of("sub", id, "email", id + "@example.com"), "sub");
        return new OAuth2AuthenticationToken(user, authorities, "google");
    }

    @TestConfiguration
    static class OcrTestConfiguration {
        @Bean @Primary OcrClient testOcrClient() { return image -> "이력서 작성 기본정보 자기소개서 취업정보"; }
    }
}
