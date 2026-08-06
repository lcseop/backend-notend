package com.startpath.inventory.web;

import com.startpath.inventory.service.DocumentGenerationException;
import com.startpath.inventory.service.DuplicateProofException;
import com.startpath.inventory.service.OcrUnavailableException;
import com.startpath.inventory.service.QuestVerificationException;
import org.springframework.context.support.DefaultMessageSourceResolvable;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.http.*;
import org.springframework.security.authentication.InsufficientAuthenticationException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import java.util.NoSuchElementException;
import java.util.Map;

@RestControllerAdvice
public class ApiExceptionHandler {
    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<Map<String, String>> validation(MethodArgumentNotValidException exception) {
        String message = exception.getBindingResult().getAllErrors().stream()
            .findFirst()
            .map(DefaultMessageSourceResolvable::getDefaultMessage)
            .orElse("입력값이 올바르지 않습니다.");
        return error(HttpStatus.BAD_REQUEST, message);
    }

    @ExceptionHandler({IllegalArgumentException.class, HttpMessageNotReadableException.class})
    ResponseEntity<Map<String, String>> badRequest(Exception exception) {
        String message = exception instanceof HttpMessageNotReadableException
            ? "요청 JSON 형식이 올바르지 않습니다."
            : exception.getMessage();
        return error(HttpStatus.BAD_REQUEST, message);
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    ResponseEntity<Map<String, String>> uploadTooLarge() {
        return error(HttpStatus.PAYLOAD_TOO_LARGE, "업로드 파일은 10MB 이하여야 합니다.");
    }

    @ExceptionHandler(NoSuchElementException.class)
    ResponseEntity<Map<String, String>> notFound(NoSuchElementException exception) {
        String message = exception.getMessage() == null ? "요청한 데이터를 찾을 수 없습니다." : exception.getMessage();
        return error(HttpStatus.NOT_FOUND, message);
    }

    @ExceptionHandler({IllegalStateException.class, InsufficientAuthenticationException.class})
    ResponseEntity<Map<String, String>> unauthorized() {
        return error(HttpStatus.UNAUTHORIZED, "OAuth 로그인이 필요합니다.");
    }

    @ExceptionHandler(DocumentGenerationException.class)
    ResponseEntity<Map<String, String>> documentGeneration(DocumentGenerationException exception) {
        return error(HttpStatus.INTERNAL_SERVER_ERROR, exception.getMessage());
    }

    @ExceptionHandler(QuestVerificationException.class)
    ResponseEntity<Map<String, String>> questRejected(QuestVerificationException exception) {
        return error(HttpStatus.UNPROCESSABLE_ENTITY, exception.getMessage());
    }

    @ExceptionHandler(DuplicateProofException.class)
    ResponseEntity<Map<String, String>> duplicateProof(DuplicateProofException exception) {
        return error(HttpStatus.CONFLICT, exception.getMessage());
    }

    @ExceptionHandler(OcrUnavailableException.class)
    ResponseEntity<Map<String, String>> ocrUnavailable(OcrUnavailableException exception) {
        return error(HttpStatus.SERVICE_UNAVAILABLE, exception.getMessage());
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    ResponseEntity<Map<String, String>> conflict() {
        return error(HttpStatus.CONFLICT, "이미 처리된 요청이거나 중복된 데이터입니다.");
    }

    private ResponseEntity<Map<String, String>> error(HttpStatus status, String message) {
        return ResponseEntity.status(status).body(Map.of("message", message));
    }
}
