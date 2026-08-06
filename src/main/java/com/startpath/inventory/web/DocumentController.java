package com.startpath.inventory.web;

import com.startpath.inventory.service.*;
import com.startpath.inventory.web.CoverLetterDtos.CoverLetterResponse;
import com.startpath.inventory.web.ProfileDtos.ProfileResponse;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/documents")
public class DocumentController {
    private static final MediaType DOCX = MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    private final ProfileService profiles;
    private final CoverLetterService coverLetters;
    private final DocumentGenerationService documents;

    public DocumentController(ProfileService profiles, CoverLetterService coverLetters, DocumentGenerationService documents) {
        this.profiles = profiles;
        this.coverLetters = coverLetters;
        this.documents = documents;
    }

    @GetMapping(value = "/resume.docx", produces = "application/vnd.openxmlformats-officedocument.wordprocessingml.document")
    public ResponseEntity<byte[]> resumeDocx(Principal principal) {
        ProfileResponse profile = requireProfile(principal);
        return download(documents.resumeDocx(profile), "resume.docx", DOCX);
    }

    @GetMapping(value = "/resume.pdf", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<byte[]> resumePdf(Principal principal) {
        ProfileResponse profile = requireProfile(principal);
        return download(documents.resumePdf(profile), "resume.pdf", MediaType.APPLICATION_PDF);
    }

    @GetMapping(value = "/cover-letter.docx", produces = "application/vnd.openxmlformats-officedocument.wordprocessingml.document")
    public ResponseEntity<byte[]> coverLetterDocx(Principal principal) {
        ProfileResponse profile = requireProfile(principal);
        CoverLetterResponse coverLetter = requireCoverLetter(principal);
        return download(documents.coverLetterDocx(profile, coverLetter), "cover-letter.docx", DOCX);
    }

    @GetMapping(value = "/cover-letter.pdf", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<byte[]> coverLetterPdf(Principal principal) {
        ProfileResponse profile = requireProfile(principal);
        CoverLetterResponse coverLetter = requireCoverLetter(principal);
        return download(documents.coverLetterPdf(profile, coverLetter), "cover-letter.pdf", MediaType.APPLICATION_PDF);
    }

    private ProfileResponse requireProfile(Principal principal) {
        return profiles.find(principal).orElseThrow(() -> new NoSuchElementException("저장된 프로필이 없습니다."));
    }

    private CoverLetterResponse requireCoverLetter(Principal principal) {
        return coverLetters.find(principal).orElseThrow(() -> new NoSuchElementException("저장된 자기소개서가 없습니다."));
    }

    private ResponseEntity<byte[]> download(byte[] body, String filename, MediaType mediaType) {
        return ResponseEntity.ok()
            .contentType(mediaType)
            .contentLength(body.length)
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
            .body(body);
    }
}
