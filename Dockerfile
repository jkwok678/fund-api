FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

# Copy only Prisma schema first and generate client inside the container
COPY prisma ./prisma
RUN npx prisma generate

# Copy the rest of the app
COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev"]
