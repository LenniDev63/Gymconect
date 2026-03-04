# Build Phase
FROM node:20-alpine AS build-stage
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Production Phase
FROM nginx:stable-alpine
COPY --from=build-stage /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Script para injetar variáveis de ambiente no frontend em tempo de execução
RUN echo "echo \"window._env_ = { API_URL: '\$API_URL' };\" > /usr/share/nginx/html/env-config.js && nginx -g 'daemon off;'" > /entrypoint.sh
RUN chmod +x /entrypoint.sh

EXPOSE 80
ENTRYPOINT ["/bin/sh", "/entrypoint.sh"]

