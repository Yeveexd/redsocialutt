# Se construye desde la raiz del repo (contexto "/") para usar el pnpm-lock.yaml del monorepo.
FROM node:22-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates python3 make g++ && rm -rf /var/lib/apt/lists/*
RUN npm install -g pnpm@12.16.1
WORKDIR /repo
COPY . .
RUN pnpm install --frozen-lockfile --filter "api..."
WORKDIR /repo/apps/api
RUN NODE_OPTIONS=--max-old-space-size=1536 pnpm run build
ENV NODE_ENV=production
ENV PORT=8080
EXPOSE 8080
CMD ["node", "dist/src/main.js"]
