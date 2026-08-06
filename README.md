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

JSON은 원본 구조를 보존하므로 재가져오기에 적합하고, CSV는 표 계산 프로그램 열람용입니다. PDF/이미지 출력은 브라우저 인쇄 기능으로 확장할 수 있습니다.
