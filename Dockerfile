# ETAPA 1: Construccion del proyecto
FROM node:22-trixie-slim AS builder

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

# ETAPA 2: Imagen final sin npm global
FROM debian:trixie-slim

RUN apt-get update \
    && apt-get upgrade -y \
    && apt-get install -y --no-install-recommends \
       libstdc++6 libatomic1 ca-certificates \
    && rm -rf /var/lib/apt/lists/*

RUN groupadd -g 1000 node \
    && useradd -m -u 1000 -g node node

WORKDIR /app

COPY --from=builder /usr/local/bin/node /usr/local/bin/node

COPY --from=builder --chown=node:node /app /app

RUN chown node:node /app

USER node

CMD ["node", "node_modules/jest/bin/jest.js", "--runInBand"]
