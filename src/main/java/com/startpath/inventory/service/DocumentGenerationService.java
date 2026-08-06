package com.startpath.inventory.service;

import com.startpath.inventory.domain.ItemType;
import com.startpath.inventory.web.CoverLetterDtos.CoverLetterResponse;
import com.startpath.inventory.web.CoverLetterDtos.SectionResponse;
import com.startpath.inventory.web.ProfileDtos.ItemResponse;
import com.startpath.inventory.web.ProfileDtos.ProfileResponse;
import org.apache.pdfbox.pdmodel.*;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDType0Font;
import org.apache.fontbox.ttf.TrueTypeCollection;
import org.apache.fontbox.ttf.TrueTypeFont;
import org.apache.poi.xwpf.usermodel.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import tools.jackson.databind.ObjectMapper;

import java.io.*;
import java.nio.file.*;
import java.util.*;

@Service
public class DocumentGenerationService {
    private static final Map<ItemType, String> SECTION_NAMES = Map.of(
        ItemType.EDUCATION, "학력",
        ItemType.CAREER, "경력 및 프로젝트",
        ItemType.TRAINING, "교육 및 연수",
        ItemType.CERTIFICATE, "자격 및 수상",
        ItemType.LANGUAGE, "어학 능력",
        ItemType.CUSTOM, "기타 경험"
    );

    private final ObjectMapper mapper;
    private final String configuredFontPath;

    public DocumentGenerationService(ObjectMapper mapper, @Value("${resume.document.font-path:}") String configuredFontPath) {
        this.mapper = mapper;
        this.configuredFontPath = configuredFontPath;
    }

    public byte[] resumeDocx(ProfileResponse profile) {
        try (XWPFDocument document = new XWPFDocument(); ByteArrayOutputStream output = new ByteArrayOutputStream()) {
            addDocxTitle(document, profile.name() + " 이력서");
            addDocxParagraph(document, "프로필", "이름: " + profile.name() + "  |  성장 레벨: " + profile.grade());
            String goals = formatGoals(profile.goals());
            if (!goals.isBlank()) addDocxParagraph(document, "소개 및 목표", goals);

            for (DocumentSection section : resumeSections(profile)) {
                addDocxSection(document, section);
            }
            document.write(output);
            return output.toByteArray();
        } catch (IOException exception) {
            throw new DocumentGenerationException("Word 이력서를 생성하지 못했습니다.", exception);
        }
    }

    public byte[] coverLetterDocx(ProfileResponse profile, CoverLetterResponse coverLetter) {
        try (XWPFDocument document = new XWPFDocument(); ByteArrayOutputStream output = new ByteArrayOutputStream()) {
            addDocxTitle(document, coverLetter.title());
            XWPFParagraph author = document.createParagraph();
            author.setAlignment(ParagraphAlignment.RIGHT);
            addRun(author, profile.name(), 11, true);
            for (SectionResponse section : coverLetter.sections()) {
                addDocxParagraph(document, section.prompt(), section.content());
            }
            document.write(output);
            return output.toByteArray();
        } catch (IOException exception) {
            throw new DocumentGenerationException("Word 자기소개서를 생성하지 못했습니다.", exception);
        }
    }

    public byte[] resumePdf(ProfileResponse profile) {
        List<PdfBlock> blocks = new ArrayList<>();
        blocks.add(new PdfBlock(profile.name() + " 이력서", List.of(), true));
        blocks.add(new PdfBlock("프로필", List.of("이름: " + profile.name() + "  |  성장 레벨: " + profile.grade()), false));
        String goals = formatGoals(profile.goals());
        if (!goals.isBlank()) blocks.add(new PdfBlock("소개 및 목표", List.of(goals), false));
        for (DocumentSection section : resumeSections(profile)) {
            List<String> lines = new ArrayList<>();
            for (DocumentEntry entry : section.entries()) {
                lines.add(entry.title());
                entry.fields().forEach((label, value) -> lines.add(label + ": " + value));
                lines.add("");
            }
            blocks.add(new PdfBlock(section.title(), lines, false));
        }
        return pdf(blocks, "PDF 이력서를 생성하지 못했습니다.");
    }

    public byte[] coverLetterPdf(ProfileResponse profile, CoverLetterResponse coverLetter) {
        List<PdfBlock> blocks = new ArrayList<>();
        blocks.add(new PdfBlock(coverLetter.title(), List.of(), true));
        blocks.add(new PdfBlock("작성자", List.of(profile.name()), false));
        coverLetter.sections().forEach(section -> blocks.add(new PdfBlock(section.prompt(), List.of(section.content()), false)));
        return pdf(blocks, "PDF 자기소개서를 생성하지 못했습니다.");
    }

    private List<DocumentSection> resumeSections(ProfileResponse profile) {
        Map<ItemType, List<DocumentEntry>> grouped = new LinkedHashMap<>();
        for (ItemType type : ItemType.values()) grouped.put(type, new ArrayList<>());
        for (ItemResponse item : profile.items()) grouped.get(item.type()).addAll(entries(item));
        return grouped.entrySet().stream()
            .filter(entry -> !entry.getValue().isEmpty())
            .map(entry -> new DocumentSection(SECTION_NAMES.get(entry.getKey()), entry.getValue()))
            .toList();
    }

    private List<DocumentEntry> entries(ItemResponse item) {
        if (item.content() == null || item.content().isBlank()) return List.of();
        try {
            ItemTable table = mapper.readValue(item.content(), ItemTable.class);
            if (table.columns() == null || table.rows() == null) return plainEntry(item);
            List<DocumentEntry> entries = new ArrayList<>();
            for (Map<String, Object> row : table.rows()) {
                LinkedHashMap<String, String> fields = new LinkedHashMap<>();
                for (Column column : table.columns()) {
                    String value = Objects.toString(row.get(column.key()), "").trim();
                    if (!value.isBlank()) fields.put(column.label(), value);
                }
                if (!fields.isEmpty()) entries.add(new DocumentEntry(item.title(), fields));
            }
            return entries;
        } catch (Exception ignored) {
            return plainEntry(item);
        }
    }

    private List<DocumentEntry> plainEntry(ItemResponse item) {
        return List.of(new DocumentEntry(item.title(), new LinkedHashMap<>(Map.of("내용", item.content()))));
    }

    private String formatGoals(String goals) {
        if (goals == null || goals.isBlank()) return "";
        try {
            String[] values = mapper.readValue(goals, String[].class);
            return String.join("\n", Arrays.stream(values).map(value -> "• " + value).toList());
        } catch (Exception ignored) {
            return goals;
        }
    }

    private void addDocxTitle(XWPFDocument document, String text) {
        XWPFParagraph paragraph = document.createParagraph();
        paragraph.setAlignment(ParagraphAlignment.CENTER);
        paragraph.setSpacingAfter(360);
        addRun(paragraph, text, 22, true);
    }

    private void addDocxParagraph(XWPFDocument document, String heading, String content) {
        XWPFParagraph title = document.createParagraph();
        title.setSpacingBefore(240);
        title.setSpacingAfter(80);
        addRun(title, heading, 14, true);
        for (String line : content.split("\\R", -1)) {
            XWPFParagraph paragraph = document.createParagraph();
            paragraph.setSpacingAfter(60);
            addRun(paragraph, line, 10, false);
        }
    }

    private void addDocxSection(XWPFDocument document, DocumentSection section) {
        XWPFParagraph heading = document.createParagraph();
        heading.setSpacingBefore(240);
        heading.setSpacingAfter(100);
        addRun(heading, section.title(), 14, true);
        for (DocumentEntry entry : section.entries()) {
            XWPFParagraph entryTitle = document.createParagraph();
            entryTitle.setSpacingBefore(100);
            addRun(entryTitle, entry.title(), 11, true);
            XWPFTable table = document.createTable(entry.fields().size(), 2);
            int row = 0;
            for (Map.Entry<String, String> field : entry.fields().entrySet()) {
                setCellText(table.getRow(row).getCell(0), field.getKey(), true);
                setCellText(table.getRow(row).getCell(1), field.getValue(), false);
                row++;
            }
        }
    }

    private void setCellText(XWPFTableCell cell, String text, boolean bold) {
        XWPFParagraph paragraph = cell.getParagraphs().getFirst();
        addRun(paragraph, text, 9, bold);
    }

    private void addRun(XWPFParagraph paragraph, String text, int size, boolean bold) {
        XWPFRun run = paragraph.createRun();
        run.setFontFamily("Malgun Gothic");
        run.setFontSize(size);
        run.setBold(bold);
        run.setText(text == null ? "" : text);
    }

    private byte[] pdf(List<PdfBlock> blocks, String failureMessage) {
        try (PDDocument document = new PDDocument(); ByteArrayOutputStream output = new ByteArrayOutputStream()) {
            Path fontPath = resolveFontPath();
            if (fontPath.toString().toLowerCase(Locale.ROOT).endsWith(".ttc")) {
                try (TrueTypeCollection collection = new TrueTypeCollection(fontPath.toFile())) {
                    TrueTypeFont trueTypeFont = collection.getFontByName("NotoSansCJKkr-Regular");
                    if (trueTypeFont == null) trueTypeFont = collection.getFontByName("NotoSansKR-Regular");
                    if (trueTypeFont == null) throw new DocumentGenerationException("한글 글꼴 컬렉션에서 한국어 글꼴을 찾지 못했습니다.");
                    writePdf(document, PDType0Font.load(document, trueTypeFont, true), blocks, output);
                }
            } else {
                try (InputStream fontStream = Files.newInputStream(fontPath)) {
                    writePdf(document, PDType0Font.load(document, fontStream, true), blocks, output);
                }
            }
            return output.toByteArray();
        } catch (Exception exception) {
            throw new DocumentGenerationException(failureMessage, exception);
        }
    }

    private void writePdf(PDDocument document, PDType0Font font, List<PdfBlock> blocks, OutputStream output) throws IOException {
        try (PdfCanvas canvas = new PdfCanvas(document, font)) {
            for (PdfBlock block : blocks) canvas.add(block);
        }
        document.save(output);
    }

    private Path resolveFontPath() {
        List<String> candidates = new ArrayList<>();
        if (!configuredFontPath.isBlank()) candidates.add(configuredFontPath);
        candidates.add("C:/Windows/Fonts/malgun.ttf");
        candidates.add("C:/Windows/Fonts/NotoSansKR-Regular.ttf");
        candidates.add("/usr/share/fonts/noto/NotoSansKR-Regular.ttf");
        candidates.add("/usr/share/fonts/truetype/noto/NotoSansKR-Regular.ttf");
        candidates.add("/usr/share/fonts/noto/NotoSansCJK-Regular.ttc");
        return candidates.stream().map(Path::of).filter(Files::isRegularFile).findFirst()
            .orElseThrow(() -> new DocumentGenerationException("PDF 생성을 위한 한글 글꼴을 찾지 못했습니다. RESUME_FONT_PATH를 설정해 주세요."));
    }

    private record ItemTable(Integer version, List<Column> columns, List<Map<String, Object>> rows) {}
    private record Column(String key, String label, String type) {}
    private record DocumentSection(String title, List<DocumentEntry> entries) {}
    private record DocumentEntry(String title, LinkedHashMap<String, String> fields) {}
    private record PdfBlock(String heading, List<String> lines, boolean documentTitle) {}

    private static final class PdfCanvas implements AutoCloseable {
        private static final float MARGIN = 54;
        private final PDDocument document;
        private final PDType0Font font;
        private PDPageContentStream stream;
        private float y;

        private PdfCanvas(PDDocument document, PDType0Font font) throws IOException {
            this.document = document;
            this.font = font;
            newPage();
        }

        private void add(PdfBlock block) throws IOException {
            float headingSize = block.documentTitle() ? 20 : 14;
            ensureSpace(block.documentTitle() ? 50 : 38);
            writeLine(block.heading(), headingSize, true);
            y -= block.documentTitle() ? 18 : 8;
            for (String line : block.lines()) {
                for (String wrapped : wrap(line, 10, PDRectangle.A4.getWidth() - MARGIN * 2)) {
                    ensureSpace(18);
                    writeLine(wrapped, 10, false);
                }
                y -= 3;
            }
            y -= 10;
        }

        private List<String> wrap(String text, float size, float width) throws IOException {
            List<String> result = new ArrayList<>();
            for (String sourceLine : supportedText(Objects.toString(text, "")).split("\\R", -1)) {
                if (sourceLine.isEmpty()) { result.add(""); continue; }
                StringBuilder line = new StringBuilder();
                for (int offset = 0; offset < sourceLine.length();) {
                    int next = sourceLine.offsetByCodePoints(offset, 1);
                    String candidate = line + sourceLine.substring(offset, next);
                    if (!line.isEmpty() && font.getStringWidth(candidate) / 1000f * size > width) {
                        result.add(line.toString());
                        line.setLength(0);
                    }
                    line.append(sourceLine, offset, next);
                    offset = next;
                }
                result.add(line.toString());
            }
            return result;
        }

        private String supportedText(String text) throws IOException {
            StringBuilder result = new StringBuilder();
            for (int offset = 0; offset < text.length();) {
                int codePoint = text.codePointAt(offset);
                if (codePoint == '\n' || codePoint == '\r' || font.hasGlyph(codePoint)) {
                    result.appendCodePoint(codePoint);
                } else {
                    result.append('□');
                }
                offset += Character.charCount(codePoint);
            }
            return result.toString();
        }

        private void writeLine(String text, float size, boolean bold) throws IOException {
            stream.beginText();
            stream.setFont(font, size);
            stream.newLineAtOffset(MARGIN, y);
            stream.showText(Objects.toString(text, ""));
            stream.endText();
            y -= size + (bold ? 7 : 5);
        }

        private void ensureSpace(float needed) throws IOException {
            if (y - needed < MARGIN) newPage();
        }

        private void newPage() throws IOException {
            if (stream != null) stream.close();
            PDPage page = new PDPage(PDRectangle.A4);
            document.addPage(page);
            stream = new PDPageContentStream(document, page);
            y = PDRectangle.A4.getHeight() - MARGIN;
        }

        @Override public void close() throws IOException { if (stream != null) stream.close(); }
    }
}
