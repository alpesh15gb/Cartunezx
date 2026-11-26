FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json vite.config.ts index.html ./
COPY src ./src
COPY scripts ./scripts
COPY public ./public
RUN npm run build -- --base=/storefront/

FROM nginx:1.30-alpine
RUN apk add --no-cache ca-certificates
COPY deploy/storefront.nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html/storefront
