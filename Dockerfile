FROM node:22-alpine3.25 AS builder
RUN apk --no-cache upgrade
WORKDIR /app

COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM alpine:3.25
RUN apk add --no-cache ca-certificates libatomic libstdc++ \
    && addgroup -g 1000 node \
    && adduser -D -u 1000 -G node node

WORKDIR /app
COPY --from=builder /usr/local/bin/node /usr/local/bin/node
COPY --from=builder --chown=node:node /app/ /app/
RUN chown node:node /app

USER node
CMD ["node", "node_modules/jest/bin/jest.js", "--runInBand"]
