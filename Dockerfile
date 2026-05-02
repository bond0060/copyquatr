# Build static site + baked ingest JSON, then serve with `serve` (honours Cloud Run $PORT).
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run sync:next-events
RUN npm run build

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
RUN npm install -g serve@14.2.4
COPY --from=build /app/dist ./dist
EXPOSE 8080
ENV PORT=8080
CMD ["sh", "-c", "serve -s dist -l \"tcp://0.0.0.0:${PORT}\""]
