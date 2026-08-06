# WayAble

> 교통약자를 위한 End-to-End 무장애 이동 플랫폼
> “우리는 길을 알려주는 것이 아니라, 이동할 수 있는 길을 알려줍니다.”

명지전문대학 교내 해커톤에서 22시간 안에 구현하는 웹 서비스입니다. 휠체어 사용자, 보행이 불편한 고령자, 목발 사용자, 유모차 이용자가 목적지의 접근성뿐 아니라 이동 경로의 단절 가능성까지 한 번에 확인할 수 있게 합니다.

## 1. 문제와 해결 방법

기존 지도는 목적지까지의 거리와 시간은 알려주지만 계단, 경사로, 엘리베이터 운행 중지처럼 교통약자에게 이동을 불가능하게 만드는 조건은 충분히 반영하지 못합니다.

WayAble은 다음 정보를 하나의 이동 여정으로 연결합니다.

1. 목적지의 장애인 편의시설 정보
2. 계단과 급경사를 피하는 무장애 경로
3. 지하철 엘리베이터의 실시간 운행 상태
4. 경로 단절 시 경고와 이용 가능한 대체 경로

## 2. 22시간 MVP

### 반드시 완성할 사용자 흐름

1. 사용자가 출발지와 목적지를 입력한다.
2. 일반 경로와 무장애 추천 경로를 비교한다.
3. 추천 경로에 포함된 역과 엘리베이터 상태를 확인한다.
4. 운행 중지 엘리베이터가 있으면 경고를 표시한다.
5. 사용자는 문제가 없는 대체 경로를 선택한다.
6. 목적지의 경사로, 승강기, 장애인 화장실 등 접근성 정보를 확인한다.

### 구현 우선순위

| 등급 | 기능 | 구현 기준 |
|---|---|---|
| P0 | 출발지·목적지 검색 | 지도에서 위치 선택 가능 |
| P0 | 일반/무장애 경로 비교 | 시간, 거리, 주의 요소 표시 |
| P0 | 엘리베이터 상태 | 정상/중지 상태를 경로에 결합 |
| P0 | 단절 경고·대체 경로 | 시연에서 반드시 작동 |
| P0 | 목적지 접근성 | 주요 편의시설과 접근성 점수 표시 |
| P1 | 사용자 장애물 제보 | 유형·위치·설명 등록 |
| P1 | 주변 편의시설 | 화장실·충전기·엘리베이터 표시 |
| P2 | 접근성 대시보드 | 발표용 집계 화면 |

P0가 끝나기 전에는 P1/P2를 구현하지 않습니다.

## 3. 핵심 시연 시나리오

시연 데이터는 API 장애나 데이터 변동에 대비해 고정된 성공 경로도 준비합니다.

- 출발: 명지전문대학
- 목적지: 종로3가 인근 접근 가능 시설
- 결과: 일반 경로와 무장애 경로 비교
- 사건: 환승 구간 엘리베이터 운행 중지
- 해결: 정상 엘리베이터만 사용하는 대체 경로 제시
- 도착: 목적지 경사로·승강기·장애인 화장실 확인

## 4. 화면 구성

### `/` 검색 및 지도

- 출발지/목적지 검색창
- 현재 위치 사용
- 지도 마커와 경로 선
- 일반 경로/무장애 경로 카드

### `/routes/:id` 이동 상세

- 구간별 이동 타임라인
- 역 출입구와 엘리베이터 상태
- 위험 구간 경고
- 대체 경로 선택

### `/places/:id` 장소 상세

- 접근성 점수
- 경사로, 엘리베이터, 장애인 화장실, 주차구역 정보
- 공식 데이터 출처와 갱신 시각

### `/reports/new` 장애물 제보 (P1)

- 지도에서 위치 선택
- 계단/공사/적치물/경사로 막힘/엘리베이터 고장 분류
- 설명과 사진 등록

### `/dashboard` 접근성 현황 (P2)

- 지역별 접근성 점수
- 제보 유형 및 건수
- 접근성 취약 지역 시각화

## 5. 권장 기술 스택

- Frontend: React + TypeScript + Vite, Tailwind CSS, TanStack Query
- Map: Kakao Maps JavaScript SDK
- Backend: Spring Boot 3 + Java 21, Spring Data JPA, Spring Validation
- Database: PostgreSQL 16 + PostGIS
- API 문서: springdoc-openapi (Swagger UI)
- Infra: Docker Compose, AWS EC2, Nginx
- 파일 저장(P1): 개발 중 로컬 볼륨, 여유가 있으면 Amazon S3

팀이 Java/Spring보다 Node.js에 훨씬 익숙하다면 Backend만 NestJS로 바꿔도 전체 구조는 동일합니다. 해커톤에서는 새로운 기술보다 팀이 가장 빠르게 디버깅할 수 있는 기술을 선택합니다.

## 6. 시스템 구조

```text
Browser
  └─ Nginx (:80)
      ├─ /       → Frontend static files
      └─ /api/*  → Backend (:8080)
                       ├─ PostgreSQL/PostGIS (:5432)
                       ├─ Kakao Mobility/Map API
                       └─ 공공데이터포털 API
```

외부 공공 API는 브라우저가 아니라 백엔드에서 호출합니다. API 키를 숨기고, 응답 형식을 통일하며, 장애 시 캐시 또는 시연용 데이터로 대체하기 위해서입니다.

## 7. 저장소 구조

```text
backend-notend/
├─ frontend/
│  ├─ src/
│  │  ├─ api/
│  │  ├─ components/
│  │  ├─ features/
│  │  │  ├─ map/
│  │  │  ├─ route/
│  │  │  ├─ place/
│  │  │  └─ report/
│  │  ├─ pages/
│  │  └─ types/
│  └─ Dockerfile
├─ backend/
│  ├─ src/main/java/.../
│  │  ├─ common/
│  │  ├─ route/
│  │  ├─ place/
│  │  ├─ elevator/
│  │  └─ report/
│  ├─ src/main/resources/
│  └─ Dockerfile
├─ infra/
│  └─ nginx.conf
├─ docs/
│  ├─ api.md
│  └─ demo-scenario.md
├─ .env.example
├─ compose.yaml
└─ README.md
```

프론트엔드와 백엔드는 기능 단위 이름(`route`, `place`, `elevator`, `report`)을 맞춰 의사소통 비용을 줄입니다.

## 8. 최소 API 설계

| Method | Endpoint | 역할 |
|---|---|---|
| GET | `/api/places/search?query=` | 장소 검색 |
| GET | `/api/places/{id}` | 장소 및 접근성 상세 |
| POST | `/api/routes` | 일반/무장애 경로 계산 |
| GET | `/api/routes/{id}` | 경로 상세 조회 |
| GET | `/api/elevators?station=` | 역별 엘리베이터 상태 |
| GET | `/api/facilities/nearby?lat=&lng=` | 주변 편의시설 조회 |
| POST | `/api/reports` | 장애물 제보(P1) |
| PATCH | `/api/reports/{id}/status` | 제보 상태 변경(P1) |

모든 외부 데이터는 백엔드 내부 모델로 변환해서 반환합니다. 프론트엔드가 공공 API별 필드명과 오류 형식을 알게 하지 않습니다.

### 경로 생성 요청 예시

```json
{
  "origin": { "name": "명지전문대학", "lat": 37.5846, "lng": 126.9252 },
  "destination": { "name": "종로3가", "lat": 37.5716, "lng": 126.9919 },
  "profile": "WHEELCHAIR"
}
```

### 경로 응답의 핵심 형태

```json
{
  "routes": [
    {
      "id": "accessible-1",
      "type": "ACCESSIBLE",
      "durationMinutes": 42,
      "distanceMeters": 9800,
      "available": true,
      "warnings": [],
      "segments": []
    }
  ],
  "dataUpdatedAt": "2026-08-06T13:00:00+09:00"
}
```

## 9. 최소 데이터 모델

### `places`

- `id`, `name`, `address`, `location`
- `has_ramp`, `has_elevator`, `has_accessible_toilet`, `has_accessible_parking`
- `accessibility_score`, `source`, `source_updated_at`

### `stations` / `elevators`

- 역, 호선, 시설 식별자, 위치 설명
- 운행 상태, 마지막 확인 시각, 원본 데이터 출처

### `routes` / `route_segments`

- 출발지, 목적지, 사용자 프로필
- 경로 유형, 예상 시간, 이용 가능 여부
- 구간 순서, 이동 수단, 안내 문구, 위험 요소

### `reports` (P1)

- 위치, 유형, 설명, 사진 URL
- 상태(`ACTIVE`, `RESOLVED`), 생성 시각, 마지막 확인 시각

## 10. 접근성 점수

초기 버전은 설명 가능한 규칙 기반 점수를 사용합니다.

```text
출입구 단차 없음  30점
경사로            25점
엘리베이터        20점
장애인 화장실     15점
장애인 주차구역   10점
합계             100점
```

정보가 없음을 `없음`으로 단정하지 않고 `확인되지 않음`으로 표시합니다. 점수 옆에는 항목별 근거와 데이터 갱신 시각을 함께 노출합니다.

## 11. 외부 API 장애 대응

해커톤 시연 안정성을 위해 `DATA_MODE` 환경변수를 둡니다.

- `live`: 실제 공공데이터 API 사용
- `mock`: 저장소의 시연용 응답 사용
- `hybrid`: 실제 API 우선, 실패하면 캐시/시연 데이터 사용

운영 기본값은 `hybrid`, 테스트와 발표 리허설은 `mock`으로 고정합니다. 화면에는 데이터 출처와 갱신 시각을 표시해 실제 데이터와 시연 데이터를 혼동하지 않게 합니다.

## 12. Docker와 AWS 배포

로컬과 EC2에서 같은 `compose.yaml`을 사용합니다.

```text
services:
  frontend  → Nginx가 정적 파일 제공
  backend   → Spring Boot API
  db        → PostgreSQL + PostGIS
```

배포 순서:

1. EC2 Ubuntu 인스턴스 준비
2. 보안 그룹에서 22(개발자 IP), 80/443(전체)만 허용
3. Docker와 Compose 설치
4. 저장소 clone 및 `.env` 작성
5. `docker compose up -d --build`
6. `/api/health`와 메인 화면 확인

해커톤 MVP는 단일 EC2로 충분합니다. 시간이 남을 때만 도메인과 HTTPS를 추가합니다.

## 13. 22시간 작업 계획

| 시간 | 목표 |
|---|---|
| 0–1h | 역할 분담, 화면/API 계약, 시연 경로 확정 |
| 1–3h | 프로젝트·Docker·DB 골격, 지도 화면 |
| 3–7h | 장소 검색/상세, 공공데이터 어댑터 |
| 7–12h | 경로 비교, 엘리베이터 상태 결합 |
| 12–15h | 단절 경고와 대체 경로 시나리오 완성 |
| 15–17h | 프론트-백 통합, 로딩/오류 상태 |
| 17–19h | EC2 배포 및 시연 데이터 고정 |
| 19–21h | P1 기능 또는 UI 개선, 발표 자료 |
| 21–22h | 리허설, 버그 수정, 기능 동결 |

### 권장 역할 분담(3인 기준)

- Frontend: 지도, 검색, 경로 타임라인, 장소 상세
- Backend: API, DB, 공공데이터 변환, 경로 가용성 판정
- Integration/Presentation: 데이터 조사, Docker/AWS, 시연 시나리오, 발표 자료

두 명이라면 한 명은 화면, 한 명은 API·배포를 맡고 데이터 정제와 발표는 함께 처리합니다.

## 14. 완료 기준

- 새 환경에서 `docker compose up --build` 한 번으로 실행된다.
- 핵심 시연 시나리오가 네트워크 불안정 상황에서도 재현된다.
- 엘리베이터 중지 시 이용 불가 경로와 대체 경로가 명확히 구분된다.
- 장소 접근성 정보에 출처와 갱신 시각이 보인다.
- 모바일 화면 폭에서도 검색부터 장소 상세까지 사용할 수 있다.
- 발표 1시간 전에는 기능을 동결하고 리허설한다.

## 15. 바로 다음 구현 순서

1. `frontend`, `backend`, `compose.yaml` 프로젝트 골격 생성
2. 프론트/백이 공유할 API 응답 계약 확정
3. 고정 시연 데이터로 전체 사용자 흐름 먼저 연결
4. 공공데이터 어댑터를 하나씩 실제 API로 교체
5. EC2에 조기 배포한 뒤 기능을 추가

## 16. 현재 골격 실행하기

전체 서비스를 실행합니다.

```powershell
Copy-Item .env.example .env
docker compose up --build
```

- 서비스 화면: `http://localhost`
- API 상태: `http://localhost/api/health`
- Swagger UI: `http://localhost/api/docs`
- Mock 경로: `http://localhost/api/routes/demo`

프론트엔드만 개발할 때는 백엔드를 8080 포트에서 실행한 뒤 다음 명령을 사용합니다.

```powershell
cd frontend
npm install
npm run dev
```

Vite 개발 서버는 `/api` 요청을 `http://localhost:8080`으로 전달합니다.
