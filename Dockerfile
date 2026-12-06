FROM node:22-alpine
WORKDIR /app
COPY mcp/server.mjs ./server.mjs
ENTRYPOINT ["node", "/app/server.mjs"]
