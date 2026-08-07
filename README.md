# 자소서 키우기

캐릭터를 중심으로 학력·경력·연수·자격증·어학과 커스텀 항목을 장비 슬롯처럼 관리하는 웹 애플리케이션입니다.

## 기술 구성

- Java 21, Spring Boot 4.1, Spring MVC, Spring Data JPA, Spring Security OAuth2 Client
- PostgreSQL 17, Flyway
- HTML/CSS/Vanilla JS (Spring Boot 정적 리소스)
- Docker Compose
- AWS 배포 권장: ALB + ECS Fargate, RDS PostgreSQL, Secrets Manager, CloudWatch

## 실행

1. `.env.example`을 `.env`로 복사하고 Google/Kakao/Naver OAuth 앱 키를 입력합니다.
2. 각 OAuth 앱에 콜백을 등록합니다: `http://localhost:8080/login/oauth2/code/{google|kakao|naver}`
3. `docker compose up --build`
4. `http://localhost:8080` 접속

DBeaver 등 호스트 프로그램에서는 PostgreSQL에 `localhost:15432`로 접속합니다.

운영 환경에서는 `DATABASE_*`와 OAuth 키를 AWS Secrets Manager에서 ECS 환경변수로 주입하고, ALB의 HTTPS 주소를 OAuth 콜백으로 등록하세요.

## 주요 API

- `GET /api/profile` 내 프로필 조회
- `PUT /api/profile` 프로필과 최대 10개 슬롯 저장
- `POST /api/profile/import` JSON 가져오기(최대 1MB)
- `GET /api/profile/export` JSON 내보내기
- `GET /api/profile/export.csv` CSV 내보내기
- `GET /actuator/health` 상태 확인

### 자기소개서 문항

- `GET /api/cover-letter` 자기소개서 조회
- `PUT /api/cover-letter` 자기소개서 제목과 문항별 답변 저장

```json
{
  "title": "백엔드 개발자 자기소개서",
  "sections": [
    {"prompt": "지원 동기", "content": "지원 동기 내용", "sortOrder": 0},
    {"prompt": "직무 역량", "content": "직무 역량 내용", "sortOrder": 1}
  ]
}
```

### 문서 다운로드

- `GET /api/documents/resume.pdf`
- `GET /api/documents/resume.docx`
- `GET /api/documents/cover-letter.pdf`
- `GET /api/documents/cover-letter.docx`

이력서는 장비 슬롯에 입력한 실제 경력 데이터를 학력, 경력 및 프로젝트, 교육 및 연수, 자격 및 수상, 어학 능력, 기타 경험으로 변환합니다. 게임용 목표, 성장 레벨, 아이콘, 강화 수치는 문서에 포함하지 않습니다. PDF 생성에는 PDFBox와 호환되는 한글 TTF 글꼴이 필요합니다. Windows에서는 맑은 고딕을 자동 탐색하고 Docker 이미지에는 나눔고딕 TTF가 포함됩니다. 별도 글꼴을 사용할 때는 `RESUME_FONT_PATH`를 지정합니다.

JSON은 원본 구조를 보존하므로 재가져오기에 적합하고, CSV는 표 계산 프로그램 열람용입니다.

### 퀘스트 인증

- `GET /api/quests`: 완료 퀘스트와 스펙·보너스·최종 레벨 조회
- `POST /api/quests/verify`: 완료 화면 이미지 OCR 인증

```http
POST /api/quests/verify
Content-Type: multipart/form-data

questType: resume | job-search | mock-interview
proof: PNG 또는 JPEG 이미지
```

인증은 이미지 형식·크기·해상도를 먼저 검사한 뒤, Tesseract OCR 핵심 문구와 기준 이미지의 화면 구조 유사도를 함께 평가합니다. 성공한 퀘스트는 사용자별로 한 번만 보상하며 동일 이미지 해시의 재사용을 차단합니다. 각 퀘스트는 경험치 200과 보너스 레벨 2를 지급하고 최종 레벨은 `스펙 레벨 + 퀘스트 보너스 레벨`로 계산합니다.

로컬에서 직접 실행할 때는 한국어와 영어 학습 데이터가 포함된 Tesseract 5를 설치해야 합니다. Docker 이미지에는 `tesseract-ocr`, `tesseract-ocr-data-kor`, `tesseract-ocr-data-eng`가 포함됩니다. 실행 파일 위치가 기본값과 다르면 `OCR_COMMAND`를 설정합니다.
