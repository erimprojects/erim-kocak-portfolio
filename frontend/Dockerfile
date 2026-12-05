# ===== Fase 1: React bouwen met Node =====
FROM node:22-alpine AS build
WORKDIR /app

# Eerst alleen package-bestanden: npm ci wordt gecachet zolang de packages niet veranderen
COPY package*.json ./
RUN npm ci

# Daarna de code en de productiebuild maken (map dist/)
COPY . .
RUN npm run build

# ===== Fase 2: alleen Nginx levert de gebouwde bestanden =====
FROM nginxinc/nginx-unprivileged:stable-alpine

# Config-sjabloon: Nginx vult ${API_URL} in bij het starten van de container
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html

# Standaard voor Compose; in Azure geven we een ander adres mee
ENV API_URL=http://api:8080
EXPOSE 8080
