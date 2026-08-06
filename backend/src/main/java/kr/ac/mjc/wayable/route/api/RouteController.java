package kr.ac.mjc.wayable.route.api;

import java.time.OffsetDateTime;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/routes")
public class RouteController {
    private final String dataMode;

    public RouteController(@Value("${app.data-mode}") String dataMode) {
        this.dataMode = dataMode;
    }

    @GetMapping("/demo")
    public RouteResponse demo() {
        RouteOption general = new RouteOption(
            "general-1", "GENERAL", 36, 9100, false,
            List.of("을지로3가 환승 엘리베이터 운행 중지"),
            List.of(
                new RouteSegment(1, "WALK", "명지전문대학에서 버스 정류장까지 이동", null, null),
                new RouteSegment(2, "SUBWAY", "을지로3가에서 환승", "을지로3가", "STOPPED")
            )
        );

        RouteOption accessible = new RouteOption(
            "accessible-1", "ACCESSIBLE", 42, 9800, true,
            List.of(),
            List.of(
                new RouteSegment(1, "WALK", "완만한 경사 구간으로 이동", null, null),
                new RouteSegment(2, "SUBWAY", "충정로역 엘리베이터를 이용해 환승", "충정로", "RUNNING"),
                new RouteSegment(3, "WALK", "종로3가 5번 출구 엘리베이터 이용", "종로3가", "RUNNING")
            )
        );

        return new RouteResponse(List.of(general, accessible), dataMode, OffsetDateTime.now());
    }

    public record RouteResponse(
        List<RouteOption> routes,
        String dataMode,
        OffsetDateTime dataUpdatedAt
    ) {}

    public record RouteOption(
        String id,
        String type,
        int durationMinutes,
        int distanceMeters,
        boolean available,
        List<String> warnings,
        List<RouteSegment> segments
    ) {}

    public record RouteSegment(
        int order,
        String mode,
        String instruction,
        String station,
        String elevatorStatus
    ) {}
}

