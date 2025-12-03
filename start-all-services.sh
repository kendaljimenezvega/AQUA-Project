#!/bin/bash

# Quick Start Script for AQUA Services
# This script helps start all required services for testing

set -e

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}=== AQUA Service Startup Script ===${NC}\n"

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
  echo -e "${RED}❌ Docker is not running. Please start Docker Desktop first.${NC}"
  exit 1
fi

echo -e "${GREEN}✓ Docker is running${NC}\n"

# Function to check if a port is in use
check_port() {
  local port=$1
  if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    return 0
  else
    return 1
  fi
}

# Function to wait for a service to be ready
wait_for_service() {
  local url=$1
  local name=$2
  local max_attempts=30
  local attempt=0

  echo -e "${YELLOW}Waiting for $name to be ready...${NC}"
  while [ $attempt -lt $max_attempts ]; do
    if curl -s "$url" > /dev/null 2>&1; then
      echo -e "${GREEN}✓ $name is ready!${NC}"
      return 0
    fi
    attempt=$((attempt + 1))
    sleep 1
  done

  echo -e "${RED}❌ $name failed to start after $max_attempts attempts${NC}"
  return 1
}

# Start JSON Server
echo -e "${BLUE}--- Starting JSON Server ---${NC}"
if check_port 3001; then
  echo -e "${YELLOW}⚠ JSON Server is already running on port 3001${NC}"
else
  cd json-server
  if [ -f "Dockerfile" ]; then
    echo -e "${YELLOW}Building JSON Server Docker image...${NC}"
    docker build -t hackathon-json-server . > /dev/null 2>&1 || true

    echo -e "${YELLOW}Starting JSON Server container on port 3001...${NC}"
    docker stop json-server > /dev/null 2>&1 || true
    docker rm json-server > /dev/null 2>&1 || true
    docker run -d -p 3001:3000 --name json-server hackathon-json-server

    wait_for_service "http://localhost:3001/Companies" "JSON Server" || {
      echo -e "${RED}Failed to start JSON Server${NC}"
      exit 1
    }
  else
    echo -e "${RED}❌ JSON Server Dockerfile not found${NC}"
    echo -e "${YELLOW}Please start JSON Server manually:${NC}"
    echo -e "  cd json-server && json-server --watch db.json --port 3001"
    exit 1
  fi
  cd ..
fi
echo ""

# Start .NET Mock API
echo -e "${BLUE}--- Starting .NET Mock API ---${NC}"
if check_port 8081; then
  echo -e "${YELLOW}⚠ .NET Mock API is already running on port 8081${NC}"
else
  echo -e "${YELLOW}Pulling .NET Mock API Docker image...${NC}"
  docker pull kevinricar24/api-core-ai:latest > /dev/null 2>&1 || true

  echo -e "${YELLOW}Starting .NET Mock API container on port 8081...${NC}"
  docker stop aqua-mock-api > /dev/null 2>&1 || true
  docker rm aqua-mock-api > /dev/null 2>&1 || true
  docker run -d -p 8081:8080 --name aqua-mock-api kevinricar24/api-core-ai:latest

  wait_for_service "http://localhost:8081/health" ".NET Mock API" || {
    echo -e "${RED}Failed to start .NET Mock API${NC}"
    exit 1
  }
fi
echo ""

# Start BFF
echo -e "${BLUE}--- Starting BFF ---${NC}"
if check_port 3002; then
  echo -e "${YELLOW}⚠ BFF is already running on port 3002${NC}"
  read -p "Do you want to restart it? (y/n) " -n 1 -r
  echo
  if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${YELLOW}Stopping existing BFF...${NC}"
    pkill -f "node.*dist/index.js" || pkill -f "tsx.*src/index.ts" || true
    sleep 2
  else
    echo -e "${GREEN}BFF is already running${NC}"
  fi
fi

if ! check_port 3002; then
  cd aqua-bff

  # Check if .env exists
  if [ ! -f ".env" ]; then
    echo -e "${YELLOW}Creating .env file...${NC}"
    cat > .env << EOF
PORT=3002
NODE_ENV=development
LOG_LEVEL=debug
MOCK_API_URL=http://localhost:8081
JSON_SERVER_URL=http://localhost:3001
API_TIMEOUT=10000
EOF
  fi

  # Install dependencies if needed
  if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}Installing BFF dependencies...${NC}"
    npm install
  fi

  echo -e "${YELLOW}Starting BFF in development mode...${NC}"
  npm run dev > /tmp/aqua-bff.log 2>&1 &
  BFF_PID=$!

  wait_for_service "http://localhost:3002/health" "BFF" || {
    echo -e "${RED}Failed to start BFF${NC}"
    echo -e "${YELLOW}Check logs: tail -f /tmp/aqua-bff.log${NC}"
    kill $BFF_PID 2>/dev/null || true
    exit 1
  }

  cd ..
fi
echo ""

# Start Frontend
echo -e "${BLUE}--- Starting Frontend ---${NC}"
if check_port 5173; then
  echo -e "${YELLOW}⚠ Frontend is already running on port 5173${NC}"
  read -p "Do you want to restart it? (y/n) " -n 1 -r
  echo
  if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${YELLOW}Stopping existing frontend...${NC}"
    pkill -f "vite" || true
    sleep 2
  else
    echo -e "${GREEN}Frontend is already running${NC}"
  fi
fi

if ! check_port 5173; then
  # Install dependencies if needed
  if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}Installing frontend dependencies...${NC}"
    npm install
  fi

  echo -e "${YELLOW}Starting frontend development server...${NC}"
  npm run dev > /tmp/aqua-frontend.log 2>&1 &
  FRONTEND_PID=$!

  sleep 3
  if check_port 5173; then
    echo -e "${GREEN}✓ Frontend is ready!${NC}"
  else
    echo -e "${YELLOW}Frontend may still be starting...${NC}"
    echo -e "${YELLOW}Check logs: tail -f /tmp/aqua-frontend.log${NC}"
  fi
fi
echo ""

# Summary
echo -e "${GREEN}=== All Services Started ===${NC}\n"
echo -e "${GREEN}Service URLs:${NC}"
echo -e "  Frontend:    http://localhost:5173"
echo -e "  BFF:         http://localhost:3002"
echo -e "  JSON Server: http://localhost:3001"
echo -e "  .NET API:    http://localhost:8081"
echo ""
echo -e "${GREEN}Health Checks:${NC}"
echo -e "  BFF Health:  http://localhost:3002/health"
echo ""
echo -e "${YELLOW}Logs:${NC}"
echo -e "  BFF:         tail -f /tmp/aqua-bff.log"
echo -e "  Frontend:    tail -f /tmp/aqua-frontend.log"
echo ""
echo -e "${BLUE}Open http://localhost:5173 in your browser to test!${NC}\n"

