FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 5173

# Run development server binding to all network interfaces
CMD ["npm", "run", "dev", "--", "--host"]
