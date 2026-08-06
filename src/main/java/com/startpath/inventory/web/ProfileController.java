package com.startpath.inventory.web;

import tools.jackson.databind.ObjectMapper;
import com.startpath.inventory.service.ProfileService;
import com.startpath.inventory.web.ProfileDtos.*;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.nio.charset.StandardCharsets;
import java.security.Principal;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {
    private final ProfileService service; private final ObjectMapper mapper;
    public ProfileController(ProfileService service, ObjectMapper mapper) { this.service = service; this.mapper = mapper; }
    @GetMapping public ResponseEntity<ProfileResponse> get(Principal principal) { return ResponseEntity.of(service.find(principal)); }
    @PutMapping public ProfileResponse save(Principal principal, @Valid @RequestBody UpsertProfileRequest request) { return service.save(principal, request); }
    @PostMapping(value="/import", consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
    public ProfileResponse importJson(Principal principal, @RequestPart MultipartFile file) throws Exception {
        if (file.getSize() > 1_000_000) throw new IllegalArgumentException("가져오기 파일은 1MB 이하여야 합니다.");
        return service.save(principal, mapper.readValue(file.getBytes(), UpsertProfileRequest.class));
    }
    @GetMapping(value="/export", produces=MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<byte[]> exportJson(Principal principal) throws Exception {
        ProfileResponse response = service.find(principal).orElseThrow(() -> new NoSuchElementException("저장된 프로필이 없습니다."));
        return download(mapper.writerWithDefaultPrettyPrinter().writeValueAsBytes(response), "inventory-resume.json", MediaType.APPLICATION_JSON);
    }
    @GetMapping(value="/export.csv", produces="text/csv")
    public ResponseEntity<byte[]> exportCsv(Principal principal) {
        ProfileResponse p = service.find(principal).orElseThrow(() -> new NoSuchElementException("저장된 프로필이 없습니다."));
        StringBuilder csv = new StringBuilder("slot,type,title,enhancement,content\n");
        p.items().forEach(i -> csv.append(i.slotOrder()).append(',').append(i.type()).append(',').append(escape(i.title())).append(',').append(i.enhancement()).append(',').append(escape(i.content())).append('\n'));
        return download(csv.toString().getBytes(StandardCharsets.UTF_8), "inventory-resume.csv", MediaType.parseMediaType("text/csv;charset=UTF-8"));
    }
    private String escape(String value) { return '"' + value.replace("\"", "\"\"") + '"'; }
    private ResponseEntity<byte[]> download(byte[] body, String name, MediaType type) { return ResponseEntity.ok().contentType(type).header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\""+name+"\"").body(body); }
}
