# ===== À DIRE À L'ORAL =====
# L'image du site, en deux étapes comme chez le formateur.
# 1) Node construit le site React avec Vite (npm run build → dossier dist).
# 2) Nginx, un serveur web léger, sert ces fichiers. Node n'est plus dans l'image finale.
# VITE_API_URL vaut /api/v1 : le navigateur appelle la même adresse que le site,
# et Nginx transmet ces appels à l'API (voir nginx.conf).
#
# In English: Two-stage build: Vite builds the React app, Nginx serves it and proxies /api.
# =====

# ----- étape 1 : construction -----
FROM node:26-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ARG VITE_API_URL=/api/v1
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# ----- étape 2 : Nginx -----
FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
