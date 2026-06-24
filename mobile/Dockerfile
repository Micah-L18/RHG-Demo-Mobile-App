# ─── build: produce a static web export of the Expo app ───
FROM node:20-bookworm-slim AS build
WORKDIR /app
# API target is baked into the web bundle at build time (Expo inlines EXPO_PUBLIC_*).
ARG EXPO_PUBLIC_API_HOST=localhost
ARG EXPO_PUBLIC_API_PORT=4000
ENV EXPO_PUBLIC_API_HOST=$EXPO_PUBLIC_API_HOST
ENV EXPO_PUBLIC_API_PORT=$EXPO_PUBLIC_API_PORT
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx expo export --platform web   # outputs static site to ./dist

# ─── runtime: serve the static SPA with nginx ───
FROM nginx:1.27-alpine AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
