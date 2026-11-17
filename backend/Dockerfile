# L'image Docker de mon API.
# Node 26 (la version que j'utilise), en Alpine : une image Linux très légère.
# npm ci --omit=dev : seulement les dépendances de production (pas Jest, pas ESLint).
# USER node : l'API ne tourne pas en root dans le conteneur (moindre privilège).
# HEALTHCHECK : Docker appelle /api/v1/health pour savoir si l'API répond.
#
# In English: Production image of the API (Node 26 Alpine, non-root user, health check).
FROM node:26-alpine

WORKDIR /app

# d'abord les fichiers de dépendances : Docker garde cette étape en cache si elles ne changent pas
COPY package*.json ./
RUN npm ci --omit=dev

# puis le code (le .dockerignore écarte node_modules, .env, tests, coverage)
COPY . .

# dossier des photos envoyées par l'admin (monté sur un volume Docker), propriété de l'utilisateur node
RUN mkdir -p /app/uploads && chown node:node /app/uploads

USER node

EXPOSE 8800

HEALTHCHECK --interval=10s --timeout=3s --retries=5 \
  CMD wget -qO- http://localhost:8800/api/v1/health || exit 1

CMD ["node", "index.js"]
