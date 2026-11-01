# Image Node.js 20 LTS sur Debian Bookworm
FROM node:20-bookworm-slim

# Outils de build standards Bookworm
RUN apt-get update && apt-get install -y python3 make g++ --no-install-recommends && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copie des packages
COPY package*.json ./

# Installation propre des dépendances de production
RUN npm install --omit=dev

# Copie du code
COPY . .

# Dossier pour le volume persistant
RUN mkdir -p /data

EXPOSE 3000

ENV PORT=3000
ENV NODE_ENV=production
ENV DB_PATH=/data/chest_game.sqlite

CMD ["node", "index.js"]
