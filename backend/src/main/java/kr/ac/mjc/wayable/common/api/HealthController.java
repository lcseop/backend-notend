package kr.ac.mjc.wayable.common.api;

import java.time.OffsetDateTime;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/health")
public class HealthController {
    private final String dataMode;

    public HealthController(@Value("${app.data-mode}") String dataMode) {
        this.dataMode = dataMode;
    }

    @GetMapping
    public Map<String, Object> health() {
        return Map.of(
            "status", "UP",
            "service", "wayable-api",
            "dataMode", dataMode,
            "checkedAt", OffsetDateTime.now()
        );
    }
}

