FROM node:22.14.0-bookworm-slim

WORKDIR /app

COPY package.json ./
COPY src ./src
COPY public ./public

ENV NODE_ENV=production

CMD ["node", "src/server.js"]
