FROM node:22-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund
COPY index.js ./
USER node
EXPOSE 8787
HEALTHCHECK CMD wget -qO- http://localhost:8787/healthz >/dev/null || exit 1
CMD ["node", "index.js"]
