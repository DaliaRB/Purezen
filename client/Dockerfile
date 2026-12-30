# L'image du site, en deux étapes.
# 1. Node construit le site React avec Vite, npm run build → dossier dist.
# 2. Nginx, un serveur web léger, sert ces fichiers. Node n'est plus dans l'image finale.
# VITE_API_URL vaut /api/v1. Le navigateur appelle la même adresse que le site
# et Nginx transmet ces appels à l'API, voir nginx.conf.
#
# In English. Two-stage build. Vite builds the React app, Nginx serves it and proxies /api.

# ----- étape 1. Construction -----
FROM node:26-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ARG VITE_API_URL=/api/v1
ENV VITE_API_URL=$VITE_API_URL
# seulement pour la version en ligne, voir deploy/docker-compose.yml. Vides en local
ARG VITE_DEMO=
ARG VITE_CONTACT_EMAIL=
ARG VITE_PUBLISHER=
ARG VITE_HOST_INFO=
ENV VITE_DEMO=$VITE_DEMO VITE_CONTACT_EMAIL=$VITE_CONTACT_EMAIL VITE_PUBLISHER=$VITE_PUBLISHER VITE_HOST_INFO=$VITE_HOST_INFO
RUN npm run build

# ----- étape 2. Nginx -----
FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
