package com.startpath.inventory.service;

import com.startpath.inventory.domain.QuestType;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.*;
import java.security.MessageDigest;
import java.util.*;
import java.util.List;

@Service
public class QuestProofVerifier {
    private static final long MAX_BYTES = 8L * 1024 * 1024;
    private static final Map<QuestType, String> REFERENCES = Map.of(
        QuestType.RESUME, "img/이력서 샘플.png",
        QuestType.JOB_SEARCH, "img/채용정보 샘플.png",
        QuestType.MOCK_INTERVIEW, "img/모의면접 샘플.png"
    );
    private static final Map<QuestType, List<List<String>>> KEYWORD_GROUPS = Map.of(
        QuestType.RESUME, List.of(List.of("이력서작성", "이력서"), List.of("기본정보"), List.of("자기소개서"), List.of("취업정보")),
        QuestType.JOB_SEARCH, List.of(List.of("채용정보"), List.of("교내채용정보", "맞춤채용"), List.of("관심공고", "추천채용"), List.of("취업정보")),
        QuestType.MOCK_INTERVIEW, List.of(List.of("면접연습", "면접준비"), List.of("chatgpt", "ai질문"), List.of("기업", "직무"), List.of("문답생성", "질문생성"))
    );

    private final OcrClient ocr;
    private final Map<QuestType, double[]> referenceSignatures;

    public QuestProofVerifier(OcrClient ocr) {
        this.ocr = ocr;
        this.referenceSignatures = loadReferenceSignatures();
    }

    public VerificationResult verify(QuestType type, MultipartFile proof) {
        ValidImage submitted = readAndValidate(proof);
        String recognized = normalize(ocr.recognize(submitted.image()));
        double ocrScore = keywordScore(type, recognized);
        double visualScore = visualSimilarity(submitted.image(), referenceSignatures.get(type));
        double totalScore = ocrScore * 0.8 + visualScore * 0.2;
        if (ocrScore < 0.5 || visualScore < 0.35 || totalScore < 0.58) {
            throw new QuestVerificationException("퀘스트 화면과 충분히 유사하지 않습니다. 완료 화면 전체가 보이도록 다시 캡처해 주세요.");
        }
        return new VerificationResult(submitted.sha256(), ocrScore, visualScore, totalScore);
    }

    private ValidImage readAndValidate(MultipartFile proof) {
        if (proof == null || proof.isEmpty()) throw new IllegalArgumentException("인증 이미지를 첨부해 주세요.");
        if (proof.getSize() > MAX_BYTES) throw new IllegalArgumentException("인증 이미지는 8MB 이하여야 합니다.");
        String contentType = Objects.toString(proof.getContentType(), "");
        if (!contentType.equals("image/png") && !contentType.equals("image/jpeg")) {
            throw new IllegalArgumentException("PNG 또는 JPEG 이미지만 업로드할 수 있습니다.");
        }
        try {
            byte[] bytes = proof.getBytes();
            BufferedImage image = decodeSafely(bytes);
            return new ValidImage(image, hex(MessageDigest.getInstance("SHA-256").digest(bytes)));
        } catch (IllegalArgumentException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new IllegalArgumentException("이미지를 읽지 못했습니다.", exception);
        }
    }

    private BufferedImage decodeSafely(byte[] bytes) throws IOException {
        try (ImageInputStream input = ImageIO.createImageInputStream(new ByteArrayInputStream(bytes))) {
            Iterator<ImageReader> readers = ImageIO.getImageReaders(input);
            if (!readers.hasNext()) throw new IllegalArgumentException("손상되었거나 지원하지 않는 이미지입니다.");
            ImageReader reader = readers.next();
            try {
                reader.setInput(input, true, true);
                int width = reader.getWidth(0);
                int height = reader.getHeight(0);
                long pixels = (long) width * height;
                if (width < 640 || height < 480 || width > 8000 || height > 8000 || pixels > 30_000_000L) {
                    throw new IllegalArgumentException("이미지는 최소 640x480이며 총 3천만 픽셀 이하여야 합니다.");
                }
                return reader.read(0);
            } finally {
                reader.dispose();
            }
        }
    }

    private Map<QuestType, double[]> loadReferenceSignatures() {
        EnumMap<QuestType, double[]> signatures = new EnumMap<>(QuestType.class);
        REFERENCES.forEach((type, path) -> {
            try (InputStream input = new ClassPathResource(path).getInputStream()) {
                BufferedImage image = ImageIO.read(input);
                if (image == null) throw new IOException("invalid reference image");
                signatures.put(type, signature(image));
            } catch (IOException exception) {
                throw new IllegalStateException("퀘스트 기준 이미지를 불러오지 못했습니다: " + path, exception);
            }
        });
        return Collections.unmodifiableMap(signatures);
    }

    private double keywordScore(QuestType type, String recognized) {
        List<List<String>> groups = KEYWORD_GROUPS.get(type);
        long matched = groups.stream().filter(group -> group.stream().map(this::normalize).anyMatch(recognized::contains)).count();
        return (double) matched / groups.size();
    }

    private double visualSimilarity(BufferedImage first, double[] referenceSignature) {
        double[] a = signature(first);
        double difference = 0;
        for (int i = 0; i < a.length; i++) difference += Math.abs(a[i] - referenceSignature[i]);
        return Math.max(0, 1 - difference / a.length / 255.0);
    }

    private double[] signature(BufferedImage source) {
        BufferedImage scaled = new BufferedImage(16, 16, BufferedImage.TYPE_INT_RGB);
        Graphics2D graphics = scaled.createGraphics();
        graphics.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BILINEAR);
        graphics.drawImage(source, 0, 0, 16, 16, null);
        graphics.dispose();
        double[] values = new double[16 * 16 * 3];
        int index = 0;
        for (int y = 0; y < 16; y++) for (int x = 0; x < 16; x++) {
            Color color = new Color(scaled.getRGB(x, y));
            values[index++] = color.getRed(); values[index++] = color.getGreen(); values[index++] = color.getBlue();
        }
        return values;
    }

    private String normalize(String value) { return value == null ? "" : value.toLowerCase(Locale.ROOT).replaceAll("[^가-힣a-z0-9]", ""); }
    private String hex(byte[] bytes) { return HexFormat.of().formatHex(bytes); }

    private record ValidImage(BufferedImage image, String sha256) {}
    public record VerificationResult(String sha256, double ocrScore, double visualScore, double totalScore) {}
}
