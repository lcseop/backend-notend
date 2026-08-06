package com.startpath.inventory.service;

import com.startpath.inventory.domain.ItemType;
import com.startpath.inventory.web.CoverLetterDtos.CoverLetterResponse;
import com.startpath.inventory.web.CoverLetterDtos.SectionResponse;
import com.startpath.inventory.web.ProfileDtos.ItemResponse;
import com.startpath.inventory.web.ProfileDtos.ProfileResponse;
import org.apache.fontbox.ttf.TrueTypeCollection;
import org.apache.fontbox.ttf.TrueTypeFont;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDType0Font;
import org.apache.poi.xwpf.usermodel.*;
import org.openxmlformats.schemas.wordprocessingml.x2006.main.CTBody;
import org.openxmlformats.schemas.wordprocessingml.x2006.main.CTPageMar;
import org.openxmlformats.schemas.wordprocessingml.x2006.main.CTPageSz;
import org.openxmlformats.schemas.wordprocessingml.x2006.main.CTSectPr;
import org.openxmlformats.schemas.wordprocessingml.x2006.main.STPageOrientation;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import tools.jackson.databind.ObjectMapper;

import java.io.*;
import java.awt.Color;
import java.math.BigInteger;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.*;

@Service
public class DocumentGenerationService {
    private static final String DOCX_FONT = "Malgun Gothic";
    private static final String NAVY = "243B64";
    private static final String BLUE = "3F6EDC";
    private static final String MUTED = "667085";
    private static final String LINE = "D9E0EA";
    private static final String LABEL_FILL = "F4F7FB";
    private static final int TABLE_WIDTH = 9_860;
    private static final int LABEL_WIDTH = 2_200;
    private static final int VALUE_WIDTH = TABLE_WIDTH - LABEL_WIDTH;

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
            configureDocx(document);
            addResumeHeader(document, profile.name());

            List<DocumentSection> sections = resumeSections(profile);
            if (sections.isEmpty()) {
                addEmptyDocxState(document, "등록된 이력 정보가 없습니다.");
            } else {
                sections.forEach(section -> addResumeSection(document, section));
            }

            document.write(output);
            return output.toByteArray();
        } catch (IOException exception) {
            throw new DocumentGenerationException("Word 이력서를 생성하지 못했습니다.", exception);
        }
    }

    public byte[] coverLetterDocx(ProfileResponse profile, CoverLetterResponse coverLetter) {
        try (XWPFDocument document = new XWPFDocument(); ByteArrayOutputStream output = new ByteArrayOutputStream()) {
            configureDocx(document);
            addCoverLetterHeader(document, coverLetter.title(), profile.name());

            List<SectionResponse> sections = coverLetter.sections().stream()
                .filter(section -> !section.prompt().isBlank() || !section.content().isBlank())
                .toList();
            if (sections.isEmpty()) {
                addEmptyDocxState(document, "작성된 자기소개서 문항이 없습니다.");
            } else {
                for (int index = 0; index < sections.size(); index++) {
                    addCoverLetterSection(document, index + 1, sections.get(index));
                }
            }

            document.write(output);
            return output.toByteArray();
        } catch (IOException exception) {
            throw new DocumentGenerationException("Word 자기소개서를 생성하지 못했습니다.", exception);
        }
    }

    public byte[] resumePdf(ProfileResponse profile) {
        List<DocumentSection> sections = resumeSections(profile);
        return pdf((canvas) -> {
            canvas.addResumeHeader(profile.name());
            if (sections.isEmpty()) canvas.addEmptyState("등록된 이력 정보가 없습니다.");
            else for (DocumentSection section : sections) canvas.addResumeSection(section);
        }, "PDF 이력서를 생성하지 못했습니다.");
    }

    public byte[] coverLetterPdf(ProfileResponse profile, CoverLetterResponse coverLetter) {
        List<SectionResponse> sections = coverLetter.sections().stream()
            .filter(section -> !section.prompt().isBlank() || !section.content().isBlank())
            .toList();
        return pdf((canvas) -> {
            canvas.addCoverLetterHeader(coverLetter.title(), profile.name());
            if (sections.isEmpty()) canvas.addEmptyState("작성된 자기소개서 문항이 없습니다.");
            else for (int index = 0; index < sections.size(); index++) canvas.addCoverLetterSection(index + 1, sections.get(index));
        }, "PDF 자기소개서를 생성하지 못했습니다.");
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
                    String label = Objects.toString(column.label(), "").trim();
                    String value = Objects.toString(row.get(column.key()), "").trim();
                    if (!label.isBlank() && !value.isBlank()) fields.put(label, value);
                }
                if (!fields.isEmpty()) entries.add(new DocumentEntry(cleanEntryTitle(item), fields));
            }
            return entries;
        } catch (Exception ignored) {
            return plainEntry(item);
        }
    }

    private List<DocumentEntry> plainEntry(ItemResponse item) {
        String content = Objects.toString(item.content(), "").trim();
        if (content.isBlank()) return List.of();
        LinkedHashMap<String, String> fields = new LinkedHashMap<>();
        fields.put("내용", content);
        return List.of(new DocumentEntry(cleanEntryTitle(item), fields));
    }

    private String cleanEntryTitle(ItemResponse item) {
        String title = Objects.toString(item.title(), "").trim();
        String section = SECTION_NAMES.get(item.type());
        return title.isBlank() || title.equals(section) ? "" : title;
    }

    private void configureDocx(XWPFDocument document) {
        CTBody body = document.getDocument().getBody();
        CTSectPr section = body.isSetSectPr() ? body.getSectPr() : body.addNewSectPr();
        CTPageSz pageSize = section.isSetPgSz() ? section.getPgSz() : section.addNewPgSz();
        pageSize.setW(BigInteger.valueOf(11_906));
        pageSize.setH(BigInteger.valueOf(16_838));
        pageSize.setOrient(STPageOrientation.PORTRAIT);
        CTPageMar margins = section.isSetPgMar() ? section.getPgMar() : section.addNewPgMar();
        margins.setTop(BigInteger.valueOf(1_020));
        margins.setRight(BigInteger.valueOf(1_020));
        margins.setBottom(BigInteger.valueOf(1_134));
        margins.setLeft(BigInteger.valueOf(1_020));
        margins.setHeader(BigInteger.valueOf(510));
        margins.setFooter(BigInteger.valueOf(510));
        margins.setGutter(BigInteger.ZERO);

        document.createStyles();
    }

    private void addResumeHeader(XWPFDocument document, String name) {
        XWPFParagraph title = document.createParagraph();
        title.setAlignment(ParagraphAlignment.CENTER);
        title.setSpacingAfter(100);
        addRun(title, "이력서", 24, true, NAVY);

        XWPFParagraph applicant = document.createParagraph();
        applicant.setAlignment(ParagraphAlignment.CENTER);
        applicant.setSpacingAfter(160);
        addRun(applicant, Objects.toString(name, ""), 15, true, "111827");

        XWPFParagraph rule = document.createParagraph();
        rule.setSpacingAfter(260);
        rule.setBorderBottom(Borders.SINGLE);
    }

    private void addCoverLetterHeader(XWPFDocument document, String titleText, String name) {
        XWPFParagraph title = document.createParagraph();
        title.setAlignment(ParagraphAlignment.CENTER);
        title.setSpacingAfter(140);
        addRun(title, Objects.toString(titleText, "자기소개서"), 22, true, NAVY);

        XWPFParagraph author = document.createParagraph();
        author.setAlignment(ParagraphAlignment.RIGHT);
        author.setSpacingAfter(180);
        addRun(author, "작성자  ", 10, false, MUTED);
        addRun(author, Objects.toString(name, ""), 11, true, "111827");

        XWPFParagraph rule = document.createParagraph();
        rule.setSpacingAfter(220);
        rule.setBorderBottom(Borders.SINGLE);
    }

    private void addResumeSection(XWPFDocument document, DocumentSection section) {
        addDocxSectionHeading(document, section.title());
        for (DocumentEntry entry : section.entries()) {
            if (!entry.title().isBlank()) {
                XWPFParagraph entryTitle = document.createParagraph();
                entryTitle.setSpacingBefore(80);
                entryTitle.setSpacingAfter(70);
                entryTitle.setKeepNext(true);
                addRun(entryTitle, entry.title(), 11, true, "111827");
            }
            addEntryTable(document, entry.fields());
        }
    }

    private void addDocxSectionHeading(XWPFDocument document, String text) {
        XWPFParagraph heading = document.createParagraph();
        heading.setSpacingBefore(220);
        heading.setSpacingAfter(110);
        heading.setKeepNext(true);
        addRun(heading, text, 14, true, NAVY);
        heading.setBorderBottom(Borders.SINGLE);
    }

    private void addEntryTable(XWPFDocument document, LinkedHashMap<String, String> fields) {
        XWPFTable table = document.createTable(fields.size(), 2);
        table.setWidth(TABLE_WIDTH);
        table.setCellMargins(90, 120, 90, 120);
        table.setTopBorder(XWPFTable.XWPFBorderType.SINGLE, 4, 0, LINE);
        table.setBottomBorder(XWPFTable.XWPFBorderType.SINGLE, 4, 0, LINE);
        table.setLeftBorder(XWPFTable.XWPFBorderType.SINGLE, 4, 0, LINE);
        table.setRightBorder(XWPFTable.XWPFBorderType.SINGLE, 4, 0, LINE);
        table.setInsideHBorder(XWPFTable.XWPFBorderType.SINGLE, 4, 0, LINE);
        table.setInsideVBorder(XWPFTable.XWPFBorderType.SINGLE, 4, 0, LINE);
        table.setTableAlignment(TableRowAlign.LEFT);

        int rowIndex = 0;
        for (Map.Entry<String, String> field : fields.entrySet()) {
            XWPFTableRow row = table.getRow(rowIndex++);
            XWPFTableCell labelCell = row.getCell(0);
            XWPFTableCell valueCell = row.getCell(1);
            labelCell.setWidth(Integer.toString(LABEL_WIDTH));
            valueCell.setWidth(Integer.toString(VALUE_WIDTH));
            labelCell.setColor(LABEL_FILL);
            setCellText(labelCell, field.getKey(), true, MUTED);
            setCellText(valueCell, field.getValue(), false, "111827");
        }

        XWPFParagraph spacer = document.createParagraph();
        spacer.setSpacingAfter(45);
    }

    private void addCoverLetterSection(XWPFDocument document, int number, SectionResponse section) {
        XWPFParagraph question = document.createParagraph();
        question.setSpacingBefore(260);
        question.setSpacingAfter(100);
        question.setKeepNext(true);
        addRun(question, "Q" + number + ". ", 13, true, BLUE);
        addRun(question, section.prompt(), 13, true, NAVY);

        String content = Objects.toString(section.content(), "").trim();
        if (content.isBlank()) content = "작성된 답변이 없습니다.";
        for (String line : content.split("\\R", -1)) {
            XWPFParagraph paragraph = document.createParagraph();
            paragraph.setSpacingAfter(100);
            paragraph.setSpacingBetween(1.35);
            addRun(paragraph, line, 10, false, "1F2937");
        }
    }

    private void addEmptyDocxState(XWPFDocument document, String message) {
        XWPFParagraph paragraph = document.createParagraph();
        paragraph.setAlignment(ParagraphAlignment.CENTER);
        paragraph.setSpacingBefore(480);
        addRun(paragraph, message, 11, false, MUTED);
    }

    private void setCellText(XWPFTableCell cell, String text, boolean bold, String color) {
        XWPFParagraph paragraph = cell.getParagraphs().getFirst();
        paragraph.setSpacingAfter(0);
        paragraph.setSpacingBetween(1.15);
        addRun(paragraph, text, 9, bold, color);
    }

    private void addRun(XWPFParagraph paragraph, String text, int size, boolean bold, String color) {
        XWPFRun run = paragraph.createRun();
        run.setFontFamily(DOCX_FONT);
        run.setFontFamily(DOCX_FONT, XWPFRun.FontCharRange.eastAsia);
        run.setFontSize(size);
        run.setBold(bold);
        run.setColor(color);
        run.setText(Objects.toString(text, ""));
    }

    private byte[] pdf(PdfWriter writer, String failureMessage) {
        try (PDDocument document = new PDDocument();
             ByteArrayOutputStream output = new ByteArrayOutputStream()) {
            FontPaths paths = resolveFontPaths();
            try (LoadedFont regular = loadFont(document, paths.regular(), false);
                 LoadedFont bold = loadFont(document, paths.bold(), true)) {
                try (PdfCanvas canvas = new PdfCanvas(document, regular.font(), bold.font())) {
                    writer.write(canvas);
                }
                document.save(output);
            }
            return output.toByteArray();
        } catch (Exception exception) {
            throw new DocumentGenerationException(failureMessage, exception);
        }
    }

    private FontPaths resolveFontPaths() {
        List<Path> regularCandidates = new ArrayList<>();
        if (!configuredFontPath.isBlank()) regularCandidates.add(Path.of(configuredFontPath));
        regularCandidates.add(Path.of("C:/Windows/Fonts/malgun.ttf"));
        regularCandidates.add(Path.of("C:/Windows/Fonts/NotoSansKR-Regular.ttf"));
        regularCandidates.add(Path.of("/opt/fonts/NanumGothic-Regular.ttf"));
        regularCandidates.add(Path.of("/usr/share/fonts/noto/NotoSansCJK-Regular.ttc"));
        regularCandidates.add(Path.of("/usr/share/fonts/truetype/noto/NotoSansKR-Regular.ttf"));

        Path regular = regularCandidates.stream().filter(Files::isRegularFile).findFirst()
            .orElseThrow(() -> new DocumentGenerationException("PDF 생성을 위한 한글 글꼴을 찾지 못했습니다. RESUME_FONT_PATH를 설정해 주세요."));

        List<Path> boldCandidates = new ArrayList<>();
        String lower = regular.toString().toLowerCase(Locale.ROOT);
        if (lower.endsWith("malgun.ttf")) boldCandidates.add(Path.of(regular.toString().replace("malgun.ttf", "malgunbd.ttf")));
        if (lower.contains("regular")) {
            boldCandidates.add(Path.of(regular.toString().replace("Regular", "Bold")));
            boldCandidates.add(Path.of(regular.toString().replace("regular", "bold")));
        }
        boldCandidates.add(Path.of("C:/Windows/Fonts/malgunbd.ttf"));
        boldCandidates.add(Path.of("/usr/share/fonts/noto/NotoSansCJK-Bold.ttc"));
        Path bold = boldCandidates.stream().filter(Files::isRegularFile).findFirst().orElse(regular);
        return new FontPaths(regular, bold);
    }

    private LoadedFont loadFont(PDDocument document, Path path, boolean bold) throws IOException {
        String filename = path.getFileName().toString().toLowerCase(Locale.ROOT);
        if (filename.endsWith(".ttc")) {
            TrueTypeCollection collection = new TrueTypeCollection(path.toFile());
            List<String> names = bold
                ? List.of("NotoSansCJKkr-Bold", "NotoSansKR-Bold")
                : List.of("NotoSansCJKkr-Regular", "NotoSansKR-Regular");
            TrueTypeFont selected = null;
            for (String name : names) {
                selected = collection.getFontByName(name);
                if (selected != null) break;
            }
            if (selected == null) {
                collection.close();
                throw new IOException("TTC 파일에서 한국어 글꼴을 찾지 못했습니다: " + path);
            }
            // Alpine's Noto CJK collections use OpenType/CFF outlines. PDFBox cannot
            // subset those through TTFSubsetter, so TTC fonts must be embedded whole.
            return new LoadedFont(PDType0Font.load(document, selected, false), collection);
        }
        try (InputStream stream = Files.newInputStream(path)) {
            return new LoadedFont(PDType0Font.load(document, stream, true), null);
        }
    }

    private record ItemTable(Integer version, List<Column> columns, List<Map<String, Object>> rows) {}
    private record Column(String key, String label, String type) {}
    private record DocumentSection(String title, List<DocumentEntry> entries) {}
    private record DocumentEntry(String title, LinkedHashMap<String, String> fields) {}
    private record FontPaths(Path regular, Path bold) {}

    @FunctionalInterface
    private interface PdfWriter { void write(PdfCanvas canvas) throws IOException; }

    private record LoadedFont(PDType0Font font, Closeable resource) implements AutoCloseable {
        @Override public void close() throws IOException { if (resource != null) resource.close(); }
    }

    private static final class PdfCanvas implements AutoCloseable {
        private static final float MARGIN_X = 51;
        private static final float MARGIN_TOP = 54;
        private static final float MARGIN_BOTTOM = 48;
        private static final float CONTENT_WIDTH = PDRectangle.A4.getWidth() - MARGIN_X * 2;
        private static final float LABEL_WIDTH = 108;
        private final PDDocument document;
        private final PDType0Font regular;
        private final PDType0Font bold;
        private PDPageContentStream stream;
        private float y;

        private PdfCanvas(PDDocument document, PDType0Font regular, PDType0Font bold) throws IOException {
            this.document = document;
            this.regular = regular;
            this.bold = bold;
            newPage();
        }

        private void addResumeHeader(String name) throws IOException {
            writeCentered("이력서", 24, true, 36, 59, 91);
            y -= 8;
            writeCentered(Objects.toString(name, ""), 14, true, 17, 24, 39);
            y -= 14;
            drawRule(63, 110, 220, 1.25f);
            y -= 22;
        }

        private void addCoverLetterHeader(String title, String name) throws IOException {
            writeCentered(Objects.toString(title, "자기소개서"), 22, true, 36, 59, 91);
            y -= 9;
            writeRight("작성자  " + Objects.toString(name, ""), 10, false, 31, 41, 55);
            y -= 13;
            drawRule(63, 110, 220, 1.25f);
            y -= 20;
        }

        private void addResumeSection(DocumentSection section) throws IOException {
            ensureSpace(58);
            drawSectionHeading(section.title());
            for (DocumentEntry entry : section.entries()) addEntry(entry);
            y -= 8;
        }

        private void addEntry(DocumentEntry entry) throws IOException {
            if (!entry.title().isBlank()) {
                ensureSpace(30);
                writeAt(MARGIN_X + 4, entry.title(), 10.5f, true, 17, 24, 39);
                y -= 6;
            }
            for (Map.Entry<String, String> field : entry.fields().entrySet()) addField(field.getKey(), field.getValue());
            y -= 8;
        }

        private void addField(String label, String value) throws IOException {
            List<String> valueLines = wrap(value, 9.5f, CONTENT_WIDTH - LABEL_WIDTH - 20);
            int lineCount = Math.max(1, valueLines.size());
            float height = Math.max(27, lineCount * 14 + 11);
            ensureSpace(height + 2);

            setFill(244, 247, 251);
            stream.addRect(MARGIN_X, y - height + 8, LABEL_WIDTH, height);
            stream.fill();
            setStroke(217, 224, 234);
            stream.setLineWidth(.55f);
            stream.addRect(MARGIN_X, y - height + 8, CONTENT_WIDTH, height);
            stream.stroke();

            float top = y - 7;
            writeAt(MARGIN_X + 9, label, 9, true, 102, 112, 133, top);
            float lineY = top;
            for (String line : valueLines) {
                writeAt(MARGIN_X + LABEL_WIDTH + 10, line, 9.5f, false, 31, 41, 55, lineY);
                lineY -= 14;
            }
            y -= height;
        }

        private void addCoverLetterSection(int number, SectionResponse section) throws IOException {
            ensureSpace(70);
            List<String> questionLines = wrap("Q" + number + ". " + section.prompt(), 12.5f, CONTENT_WIDTH);
            for (String line : questionLines) writeAt(MARGIN_X, line, 12.5f, true, 36, 59, 100);
            y -= 8;

            String content = Objects.toString(section.content(), "").trim();
            if (content.isBlank()) content = "작성된 답변이 없습니다.";
            for (String paragraph : content.split("\\R", -1)) {
                for (String line : wrap(paragraph, 10, CONTENT_WIDTH)) {
                    ensureSpace(17);
                    writeAt(MARGIN_X, line, 10, false, 31, 41, 55);
                }
                y -= 5;
            }
            y -= 14;
        }

        private void addEmptyState(String message) throws IOException {
            ensureSpace(70);
            y -= 26;
            writeCentered(message, 11, false, 102, 112, 133);
        }

        private void drawSectionHeading(String text) throws IOException {
            setFill(244, 247, 251);
            stream.addRect(MARGIN_X, y - 22, CONTENT_WIDTH, 25);
            stream.fill();
            writeAt(MARGIN_X + 9, text, 12.5f, true, 36, 59, 100, y - 13);
            y -= 34;
        }

        private List<String> wrap(String text, float size, float width) throws IOException {
            List<String> result = new ArrayList<>();
            String safe = supportedText(Objects.toString(text, ""), regular);
            for (String sourceLine : safe.split("\\R", -1)) {
                if (sourceLine.isEmpty()) { result.add(""); continue; }
                StringBuilder line = new StringBuilder();
                for (int offset = 0; offset < sourceLine.length();) {
                    int next = sourceLine.offsetByCodePoints(offset, 1);
                    String candidate = line + sourceLine.substring(offset, next);
                    if (!line.isEmpty() && regular.getStringWidth(candidate) / 1000f * size > width) {
                        result.add(line.toString());
                        line.setLength(0);
                    }
                    line.append(sourceLine, offset, next);
                    offset = next;
                }
                result.add(line.toString());
            }
            return result.isEmpty() ? List.of("") : result;
        }

        private String supportedText(String text, PDType0Font font) throws IOException {
            StringBuilder result = new StringBuilder();
            for (int offset = 0; offset < text.length();) {
                int codePoint = text.codePointAt(offset);
                String character = new String(Character.toChars(codePoint));
                if (codePoint == '\n' || codePoint == '\r') {
                    result.appendCodePoint(codePoint);
                } else {
                    try {
                        font.encode(character);
                        result.append(character);
                    } catch (IllegalArgumentException exception) {
                        result.append('□');
                    }
                }
                offset += Character.charCount(codePoint);
            }
            return result.toString();
        }

        private void writeCentered(String text, float size, boolean useBold, int red, int green, int blue) throws IOException {
            PDType0Font font = useBold ? bold : regular;
            String safe = supportedText(text, font);
            float width = font.getStringWidth(safe) / 1000f * size;
            writeAt((PDRectangle.A4.getWidth() - width) / 2, safe, size, useBold, red, green, blue);
        }

        private void writeRight(String text, float size, boolean useBold, int red, int green, int blue) throws IOException {
            PDType0Font font = useBold ? bold : regular;
            String safe = supportedText(text, font);
            float width = font.getStringWidth(safe) / 1000f * size;
            writeAt(PDRectangle.A4.getWidth() - MARGIN_X - width, safe, size, useBold, red, green, blue);
        }

        private void writeAt(float x, String text, float size, boolean useBold, int red, int green, int blue) throws IOException {
            writeAt(x, text, size, useBold, red, green, blue, y);
            y -= size + 5;
        }

        private void writeAt(float x, String text, float size, boolean useBold, int red, int green, int blue, float baseline) throws IOException {
            PDType0Font font = useBold ? bold : regular;
            String safe = supportedText(Objects.toString(text, ""), font);
            stream.beginText();
            stream.setFont(font, size);
            stream.setNonStrokingColor(new Color(red, green, blue));
            stream.newLineAtOffset(x, baseline);
            stream.showText(safe);
            stream.endText();
        }

        private void drawRule(int red, int green, int blue, float width) throws IOException {
            setStroke(red, green, blue);
            stream.setLineWidth(width);
            stream.moveTo(MARGIN_X, y);
            stream.lineTo(PDRectangle.A4.getWidth() - MARGIN_X, y);
            stream.stroke();
        }

        private void setFill(int red, int green, int blue) throws IOException { stream.setNonStrokingColor(new Color(red, green, blue)); }
        private void setStroke(int red, int green, int blue) throws IOException { stream.setStrokingColor(new Color(red, green, blue)); }

        private void ensureSpace(float needed) throws IOException {
            if (y - needed < MARGIN_BOTTOM) newPage();
        }

        private void newPage() throws IOException {
            if (stream != null) stream.close();
            PDPage page = new PDPage(PDRectangle.A4);
            document.addPage(page);
            stream = new PDPageContentStream(document, page);
            y = PDRectangle.A4.getHeight() - MARGIN_TOP;
        }

        @Override public void close() throws IOException { if (stream != null) stream.close(); }
    }
}
