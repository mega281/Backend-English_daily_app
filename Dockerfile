FROM node:22-alpine
RUN apk add --no-cache ca-certificates
WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

ENV NODE_ENV=production
EXPOSE 5000
CMD ["npm", "start"]