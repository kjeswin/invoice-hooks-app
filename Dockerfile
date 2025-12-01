# Build stage
FROM node:18-alpine AS builder

WORKDIR /app

# Copy root package files
COPY package.json package-lock.json ./

# Install root dependencies
RUN npm ci

# Copy all source files
COPY . .

# Build both server and client
RUN npm run build

# Server runtime stage
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package.json package-lock.json ./
COPY server/package.json server/

# Install production dependencies only for server
RUN npm ci --omit=dev && \
    cd server && npm ci --omit=dev

# Copy built server code (bundled and obfuscated)
COPY --from=builder /app/server/dist ./server/dist

# Copy built client for static serving
COPY --from=builder /app/client/dist ./public

# Set environment defaults
ENV PORT=4000 \
    CORS_ORIGINS=http://localhost:3000 \
    DB_CLIENT=memory \
    ENABLE_SEED=true

EXPOSE 4000

# Start the server
CMD ["node", "server/dist/index.js"]
