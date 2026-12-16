FROM node:24
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3001
CMD [ "npx","-y","nodemon","-L","index.js" ]


# FROM node:24
# WORKDIR /app
# COPY package*.json ./
# RUN npm install
# COPY . .
# EXPOSE 300
# CMD [ "npm","run","dev","--","--","host","0.0.0.0" ]