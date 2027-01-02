# The API, built from the folder above: docker build -f api/Dockerfile -t studio-api .
FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY modules.ts ./
COPY api ./api
ENV NODE_ENV=production PORT=8787
EXPOSE 8787
USER node
CMD ["node", "api/server.ts"]
