FROM node:24-alpine

WORKDIR /app
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=8787
ENV DATA_DIR=/data
ENV NOTEBOOK_DB=/data/notebook.sqlite

COPY package.json ./
COPY shared ./shared
COPY server ./server

RUN mkdir -p /data && chown -R node:node /app /data
USER node
VOLUME ["/data"]
EXPOSE 8787

CMD ["node", "server/index.js"]
