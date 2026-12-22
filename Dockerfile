# --- Build stage ---
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
# npm install statt npm ci: Lockfile ist ggf. nicht 100% synchron (@playwright/test
# wurde nach dem letzten install ergänzt). Nach lokalem `npm install` kann auf ci umgestellt werden.
RUN npm install --no-audit --no-fund
COPY . .
RUN npm run build

# --- Serve stage ---
FROM nginx:alpine AS serve
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -qO- http://127.0.0.1/ >/dev/null 2>&1 || exit 1
