# Build Stage
FROM node:20 AS build

WORKDIR /app

# Copy package files
COPY package*.json ./
RUN npm ci

# Copy source code
COPY . .

# Build Angular app
RUN npm run build --prod

# Production Stage
FROM nginx:stable-alpine

# Copy built app
COPY --from=build /app/dist/frontend /usr/share/nginx/html

# Copy nginx config
COPY ../nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]