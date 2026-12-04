# builds the jar in one container and ships it in a slim, non-root one
# ---------- Stage 1: build (build the application) ----------
FROM eclipse-temurin:21-jdk-noble AS build
WORKDIR /app

# Dependencies first (cached unless pom.xml changes)
COPY mvnw .
COPY .mvn .mvn
COPY pom.xml .
RUN ./mvnw dependency:go-offline -B

# Then the source
COPY src ./src
RUN ./mvnw package -B -Dmaven.test.skip=true

# ---------- Stage 2: runtime (run the application) ----------
FROM eclipse-temurin:21-jre-noble
WORKDIR /app

# Non-root user
RUN useradd -r -M -s /usr/sbin/nologin appuser
USER appuser

COPY --from=build /app/target/*.jar app.jar

EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]