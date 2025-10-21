# Use a small official node image
FROM node:18-alpine

# Create app dir
WORKDIR /usr/src/app

# copy package info and install first (leverages cache)
COPY package*.json ./
RUN npm ci --only=production

# copy source
COPY . .

# expose port and start
EXPOSE 3000
CMD ["node", "server.js"]

