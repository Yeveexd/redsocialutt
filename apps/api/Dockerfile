# Se construye desde la raiz del repo (contexto "/") para usar el pnpm-lock.yaml del monorepo.

# ---- Compilación: aquí están los compiladores y la caché de pnpm ----
FROM node:22-slim AS build
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates python3 make g++ && rm -rf /var/lib/apt/lists/*
RUN npm install -g pnpm@12.16.1
WORKDIR /repo
COPY . .
# Instalar, compilar y borrar la caché de pnpm en la misma capa para que no pese en la imagen
RUN pnpm install --frozen-lockfile --filter "api..." \
 && cd apps/api && NODE_OPTIONS=--max-old-space-size=1536 pnpm run build \
 && rm -rf /root/.cache /root/.local/share/pnpm /root/.npm

# ---- Ejecución: solo node + el código compilado, sin compiladores ----
FROM node:22-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY --from=build /repo /repo
WORKDIR /repo/apps/api
ENV NODE_ENV=production
ENV PORT=8080
EXPOSE 8080
CMD ["node", "dist/src/main.js"]
