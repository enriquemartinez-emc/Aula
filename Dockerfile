# The published app: the API serving the built frontend. See compose.yaml.

FROM node:24-alpine AS web
WORKDIR /src/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS api
WORKDIR /src
# Project files first, so package restore is cached until they change.
COPY global.json Directory.Build.props Directory.Packages.props ./
COPY backend/src/Aula.Api/Aula.Api.csproj backend/src/Aula.Api/
COPY backend/src/Aula.ServiceDefaults/Aula.ServiceDefaults.csproj backend/src/Aula.ServiceDefaults/
RUN dotnet restore backend/src/Aula.Api/Aula.Api.csproj
COPY backend/src/ backend/src/
RUN dotnet publish backend/src/Aula.Api/Aula.Api.csproj -c Release -o /app --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=api /app ./
COPY --from=web /src/frontend/dist ./wwwroot
USER $APP_UID
EXPOSE 8080
ENTRYPOINT ["dotnet", "Aula.Api.dll"]
