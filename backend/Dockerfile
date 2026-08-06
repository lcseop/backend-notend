FROM maven:3.9.9-eclipse-temurin-21-alpine AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -q -DskipTests dependency:go-offline
COPY src src
RUN mvn -q -DskipTests package

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S wayable && adduser -S wayable -G wayable
COPY --from=build /app/target/*.jar app.jar
USER wayable
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]

