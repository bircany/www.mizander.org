# Coolify / Docker dağıtımı. Sırlar imajın içine girmez; Coolify ortam değişkenleri çalışma anında verilir.
FROM node:24-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM node:24-slim AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_OUTPUT=standalone NEXT_TELEMETRY_DISABLED=1
# Derleme sırasında gerçek anahtar gerekmez; yalnızca sahte yer tutucular.
ENV PAYLOAD_SECRET=build-only-placeholder-secret-not-used-at-runtime \
    PAYLOAD_DATABASE_URI=postgresql://build:build@127.0.0.1:5432/build
RUN npm run build

FROM node:24-slim AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
RUN mkdir -p .next/cache && chown -R node:node .next
USER node
EXPOSE 3000
CMD ["node", "server.js"]
