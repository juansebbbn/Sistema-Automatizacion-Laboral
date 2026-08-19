# Build multi-stage: compila con Maven en una imagen con JDK completo, corre con un JRE liviano
# — la imagen final no lleva Maven ni el código fuente, solo el jar. Ver DEPLOY.md en la raíz del
# repo para cómo se usa esto en cada plataforma de hosting (Railway, Render, Fly.io).

FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app

# Cachear las dependencias en una capa separada del código fuente para que un cambio de código
# no obligue a redescargar todo Maven Central en cada build.
COPY pom.xml .
RUN mvn -B -q dependency:go-offline

COPY src ./src
RUN mvn -B -q clean package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
