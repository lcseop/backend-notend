package com.startpath.inventory.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.time.Duration;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;

@Component
public class TesseractOcrClient implements OcrClient {
    private final String command;
    private final String languages;
    private final Duration timeout;
    private final Semaphore slots;

    public TesseractOcrClient(
        @Value("${quest.ocr.command:tesseract}") String command,
        @Value("${quest.ocr.languages:kor+eng}") String languages,
        @Value("${quest.ocr.timeout-seconds:30}") long timeoutSeconds,
        @Value("${quest.ocr.max-concurrent:2}") int maxConcurrent) {
        this.command = command;
        this.languages = languages;
        this.timeout = Duration.ofSeconds(timeoutSeconds);
        this.slots = new Semaphore(Math.max(1, maxConcurrent), true);
    }

    @Override
    public String recognize(BufferedImage image) {
        if (!slots.tryAcquire()) throw new OcrUnavailableException("현재 OCR 요청이 많습니다. 잠시 후 다시 시도해 주세요.");
        try {
            return recognizeWithProcess(image);
        } finally {
            slots.release();
        }
    }

    private String recognizeWithProcess(BufferedImage image) {
        Path imageFile = null;
        Path outputBase = null;
        Path logFile = null;
        try {
            imageFile = Files.createTempFile("quest-proof-", ".png");
            outputBase = Files.createTempFile("quest-ocr-", "");
            Files.deleteIfExists(outputBase);
            logFile = Files.createTempFile("quest-ocr-", ".log");
            ImageIO.write(image, "png", imageFile.toFile());
            Process process = new ProcessBuilder(command, imageFile.toString(), outputBase.toString(), "-l", languages, "--psm", "11")
                .redirectErrorStream(true)
                .redirectOutput(logFile.toFile())
                .start();
            boolean finished = process.waitFor(timeout.toSeconds(), TimeUnit.SECONDS);
            if (!finished) {
                process.destroyForcibly();
                throw new OcrUnavailableException("OCR 처리 시간이 초과되었습니다.");
            }
            if (process.exitValue() != 0) throw new OcrUnavailableException("OCR 엔진을 실행하지 못했습니다.");
            return Files.readString(Path.of(outputBase + ".txt"), StandardCharsets.UTF_8);
        } catch (IOException exception) {
            throw new OcrUnavailableException("OCR 엔진을 찾을 수 없습니다. Tesseract 설치를 확인해 주세요.", exception);
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new OcrUnavailableException("OCR 처리가 중단되었습니다.", exception);
        } finally {
            delete(imageFile);
            delete(logFile);
            if (outputBase != null) delete(Path.of(outputBase + ".txt"));
        }
    }

    private void delete(Path path) {
        if (path != null) try { Files.deleteIfExists(path); } catch (IOException ignored) {}
    }
}
