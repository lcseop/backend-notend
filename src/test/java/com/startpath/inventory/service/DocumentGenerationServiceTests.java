package com.startpath.inventory.service;

import com.startpath.inventory.domain.ItemType;
import com.startpath.inventory.web.CoverLetterDtos.CoverLetterResponse;
import com.startpath.inventory.web.CoverLetterDtos.SectionResponse;
import com.startpath.inventory.web.ProfileDtos.ItemResponse;
import com.startpath.inventory.web.ProfileDtos.ProfileResponse;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.ObjectMapper;

import java.io.ByteArrayInputStream;
import java.time.Instant;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class DocumentGenerationServiceTests {

    @Test
    void resumeDocumentsUseSubmissionFormatWithoutGameMetadata() throws Exception {
        DocumentGenerationService service = service();
        ProfileResponse profile = sampleProfile();

        byte[] docx = service.resumeDocx(profile);
        try (XWPFDocument document = new XWPFDocument(new ByteArrayInputStream(docx))) {
            String text = document.getParagraphs().stream().map(paragraph -> paragraph.getText())
                .reduce("", (left, right) -> left + "\n" + right);
            String tableText = document.getTables().stream()
                .flatMap(table -> table.getRows().stream())
                .flatMap(row -> row.getTableCells().stream())
                .map(cell -> cell.getText())
                .reduce("", (left, right) -> left + "\n" + right);

            assertThat(document.getDocument().getBody().isSetSectPr()).isTrue();
            assertThat(text + tableText)
                .contains("이력서", "방울이", "학력", "한국대학교", "컴퓨터공학")
                .doesNotContain("성장 레벨", "LV.", "아이콘", "강화", "목표");
        }

        byte[] pdf = service.resumePdf(profile);
        try (var document = Loader.loadPDF(pdf)) {
            String text = new PDFTextStripper().getText(document);
            assertThat(text)
                .contains("이력서", "방울이", "학력", "한국대학교", "컴퓨터공학")
                .doesNotContain("성장 레벨", "LV.", "아이콘", "강화", "목표");
        }
    }

    @Test
    void coverLetterDocumentsKeepQuestionsAndAnswers() throws Exception {
        DocumentGenerationService service = service();
        CoverLetterResponse coverLetter = new CoverLetterResponse(1L, "지원 자기소개서", Instant.now(), List.of(
            new SectionResponse(1L, "지원 동기를 작성해 주세요.", "사용자에게 꼭 필요한 서비스를 만들고 싶습니다.", 0)
        ));

        byte[] docx = service.coverLetterDocx(sampleProfile(), coverLetter);
        try (XWPFDocument document = new XWPFDocument(new ByteArrayInputStream(docx))) {
            String text = document.getParagraphs().stream().map(paragraph -> paragraph.getText())
                .reduce("", (left, right) -> left + "\n" + right);
            assertThat(document.getDocument().getBody().isSetSectPr()).isTrue();
            assertThat(text).contains("지원 자기소개서", "방울이", "지원 동기", "필요한 서비스");
        }
    }

    private DocumentGenerationService service() {
        String fontPath = System.getenv().getOrDefault("TEST_KOREAN_FONT", "");
        return new DocumentGenerationService(new ObjectMapper(), fontPath);
    }

    private ProfileResponse sampleProfile() {
        String content = """
            {"version":2,"columns":[
              {"key":"school","label":"학교명","type":"text"},
              {"key":"major","label":"전공","type":"text"}
            ],"rows":[{"school":"한국대학교","major":"컴퓨터공학"}]}
            """;
        ItemResponse education = new ItemResponse(1L, ItemType.EDUCATION, "학력", "weapon", 9, content, 0);
        return new ProfileResponse(1L, "방울이", "character-1", 27,
            "[\"게임용 목표\"]", Instant.now(), List.of(education));
    }
}
