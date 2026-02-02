// services/docker.js
import fs from "fs";
import { run, runStream } from "./exec.js";

export async function prepareDocker(appPath, stack, domain, port) {
  if (stack === "react-vite") {
    console.log("[docker] Writing Dockerfile for react-vite");
    fs.writeFileSync(
      `${appPath}/Dockerfile`,
      `FROM node:alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm i
COPY . .
RUN npm run build || (echo "Build failed" && exit 1)

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html`,
    );
  }

  if (stack === "node-backend") {
    console.log("[docker] Writing Dockerfile for node-backend");
    fs.writeFileSync(
      `${appPath}/Dockerfile`,
      `FROM node:alpine
WORKDIR /app
COPY package*.json ./
RUN npm i
COPY . .
CMD ["node", "server.js"]`,
    );
  }

  // Write nginx reverse proxy config
  console.log("[docker] Writing nginx.conf for reverse proxy");
  fs.writeFileSync(
    `${appPath}/nginx.conf`,
    `server {
    listen 80;
    server_name ${domain};

    location / {
        proxy_pass http://app:${stack === "react-vite" ? 80 : 3000};
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}`,
  );

  console.log("[docker] Writing docker-compose.yml");
  fs.writeFileSync(
    `${appPath}/docker-compose.yml`,
    `services:
  app:
    build: .
    container_name: ${stack}_app_${Date.now()}
    restart: always
    deploy:
      resources:
        limits:
          memory: 400M
          cpus: "0.5"

  nginx:
    image: nginx:alpine
    container_name: ${stack}_nginx_${Date.now()}
    restart: always
    ports:
      - "${port}:80"
    volumes:
      - ./nginx.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on:
      - app`,
  );

  console.log("[docker] Building images...");
  await runStream(`docker compose build`, appPath, (data) => console.log(data));
  console.log("[docker] Starting containers...");
  await runStream(`docker compose up -d`, appPath, (data) => console.log(data));
}
