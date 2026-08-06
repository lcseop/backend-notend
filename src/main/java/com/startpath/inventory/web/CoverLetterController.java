package com.startpath.inventory.web;

import com.startpath.inventory.service.CoverLetterService;
import com.startpath.inventory.web.CoverLetterDtos.*;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;

@RestController
@RequestMapping("/api/cover-letter")
public class CoverLetterController {
    private final CoverLetterService service;

    public CoverLetterController(CoverLetterService service) { this.service = service; }

    @GetMapping
    public ResponseEntity<CoverLetterResponse> get(Principal principal) {
        return ResponseEntity.of(service.find(principal));
    }

    @PutMapping
    public CoverLetterResponse save(Principal principal, @Valid @RequestBody UpsertCoverLetterRequest request) {
        return service.save(principal, request);
    }
}
