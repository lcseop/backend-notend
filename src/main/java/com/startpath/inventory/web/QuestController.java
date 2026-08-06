package com.startpath.inventory.web;

import com.startpath.inventory.service.QuestService;
import com.startpath.inventory.web.QuestDtos.*;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.security.Principal;

@RestController
@RequestMapping("/api/quests")
public class QuestController {
    private final QuestService service;

    public QuestController(QuestService service) { this.service = service; }

    @GetMapping
    public QuestProgressResponse progress(Principal principal) { return service.progress(principal); }

    @PostMapping(value = "/verify", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public QuestVerificationResponse verify(
        Principal principal,
        @RequestParam("questType") String questType,
        @RequestPart("proof") MultipartFile proof) {
        return service.verify(principal, questType, proof);
    }
}
