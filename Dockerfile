FROM node:lts-alpine
WORKDIR /app
COPY proxy.js .
RUN npm install axios express
CMD ["node", "proxy.js"]
