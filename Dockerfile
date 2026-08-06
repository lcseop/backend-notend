FROM maven:3.9.11-eclipse-temurin-21 AS build
WORKDIR /workspace
COPY pom.xml .
RUN mvn -B dependency:go-offline
COPY src src
RUN mvn -B package -DskipTests
FROM eclipse-temurin:21-jre-alpine
ARG GOOGLE_FONTS_COMMIT=c28e08582e7bd36751febb3391142a5eb18bbb34
RUN apk add --no-cache ca-certificates tesseract-ocr tesseract-ocr-data-eng tesseract-ocr-data-kor \
    && mkdir -p /opt/fonts \
    && wget -q "https://raw.githubusercontent.com/google/fonts/${GOOGLE_FONTS_COMMIT}/ofl/nanumgothic/NanumGothic-Regular.ttf" -O /opt/fonts/NanumGothic-Regular.ttf \
    && wget -q "https://raw.githubusercontent.com/google/fonts/${GOOGLE_FONTS_COMMIT}/ofl/nanumgothic/NanumGothic-Bold.ttf" -O /opt/fonts/NanumGothic-Bold.ttf \
    && wget -q "https://raw.githubusercontent.com/google/fonts/${GOOGLE_FONTS_COMMIT}/ofl/nanumgothic/OFL.txt" -O /opt/fonts/OFL.txt \
    && echo "76f45ef4a6bcff344c837c95a7dcc26e017e38b5846d5ae0cdcb5b86be2e2d31  /opt/fonts/NanumGothic-Regular.ttf" | sha256sum -c - \
    && echo "f96298f9fb18e364d2370f4c3ce948ac67a2b61af992d7234bc15c42b033c674  /opt/fonts/NanumGothic-Bold.ttf" | sha256sum -c - \
    && echo "eeacf16032901d0ed0456876ec77b8f0fda6b3fecec7d972f8543eb602e6c30f  /opt/fonts/OFL.txt" | sha256sum -c - \
    && addgroup -S app \
    && adduser -S app -G app
ENV RESUME_FONT_PATH=/opt/fonts/NanumGothic-Regular.ttf
USER app
WORKDIR /app
COPY --from=build /workspace/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java","-XX:MaxRAMPercentage=75","-jar","app.jar"]
