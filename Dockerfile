# Dockerfile for AQUA Frontend
FROM node:20-alpine

WORKDIR /app

# Install dependencies (use npm ci for reproducible builds if package-lock.json exists)
COPY package*.json ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

# Copy source code
COPY . .

# Expose port
EXPOSE 5173

# Start Vite dev server
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

