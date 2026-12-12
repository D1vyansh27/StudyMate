# Build the jar with Maven, then run it on a small Java image. Used by Render (or any Docker host).
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src ./src
RUN mvn -q -B package -DskipTests

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/studymate-backend.jar app.jar
EXPOSE 8080
CMD ["sh", "-c", "java -Xmx384m -jar app.jar"]
