FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn -q -DskipTests package

FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app/target/project-management-system-1.0.0.jar app.jar
EXPOSE 8081
ENV SPRING_DATASOURCE_URL=jdbc:h2:file:/app/data/projectflow;DB_CLOSE_ON_EXIT=FALSE
ENTRYPOINT ["java", "-jar", "app.jar"]
