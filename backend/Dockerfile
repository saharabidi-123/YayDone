# Image de l'API YayDone (Node.js + Express)
FROM node:24-alpine

WORKDIR /app
ENV NODE_ENV=production \
    SCARF_ANALYTICS=false

# 1) Dépendances d'abord : cette couche reste en cache tant que
#    package.json / package-lock.json ne changent pas.
COPY package*.json ./
RUN npm ci --omit=dev

# 2) Puis le code source
COPY src ./src

# Ne pas exécuter l'application en root
USER node

EXPOSE 5000
CMD ["node", "src/server.js"]
