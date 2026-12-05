# ===== Fase 1: bouwen met de .NET SDK =====
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Eerst alleen het projectbestand + restore: deze stap wordt gecachet zolang de packages niet veranderen
COPY portfolio-backend.csproj ./
RUN dotnet restore

# Daarna de rest van de code en publiceren naar /out
COPY . .
RUN dotnet publish -c Release -o /out /p:UseAppHost=false

# ===== Fase 2: draaien met alleen de ASP.NET runtime =====
FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /out .

# De API luistert in de container op poort 8080
ENV ASPNETCORE_HTTP_PORTS=8080
EXPOSE 8080

ENTRYPOINT ["dotnet", "portfolio-backend.dll"]
