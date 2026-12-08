# YayDone — frontend Angular
# Build multi-stage : on compile avec Node, puis on sert les fichiers statiques avec Nginx.
# L'image finale ne contient ni Node ni node_modules (≈ 50 Mo au lieu de plusieurs centaines).

# ---------- Étape 1 : compilation ----------
FROM node:24-alpine AS build
WORKDIR /app

# Dépendances d'abord : cette couche reste en cache tant que package*.json ne change pas
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npx ng build --configuration production

# ---------- Étape 2 : serveur web ----------
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/yaydone/browser /usr/share/nginx/html

EXPOSE 80
HEALTHCHECK --interval=10s --timeout=3s --retries=5 CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
