FROM node:20-alpine
WORKDIR /app
COPY public ./public
COPY server.js package.json ./
ENV PORT=8787
EXPOSE 8787
USER node
CMD ["node", "server.js"]
