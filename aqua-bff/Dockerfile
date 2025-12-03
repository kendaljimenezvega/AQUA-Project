# Dockerfile for AQUA BFF
FROM node:20-alpine

WORKDIR /app

# Install dependencies (use npm ci for reproducible builds if package-lock.json exists)
COPY package*.json ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

# Copy source code
COPY . .

# Expose port
EXPOSE 3002

# Health check
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3002/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Use tsx for hot reload
CMD ["npm", "run", "dev"]

