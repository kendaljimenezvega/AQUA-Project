#!/bin/bash

# Standalone BFF Testing Script
# This script helps test the BFF layer independently by managing dependencies

set -e

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Configuration
BFF_PORT=3002
JSON_SERVER_PORT=3000
MOCK_API_PORT=8081

echo -e "${GREEN}=== AQUA BFF Standalone Testing Setup ===${NC}\n"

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
      echo -e "${GREEN}$name is ready!${NC}"
      return 0
    fi
    attempt=$((attempt + 1))
    sleep 1
  done

  echo -e "${RED}$name failed to start after $max_attempts attempts${NC}"
  return 1
}

# Check if JSON Server is running
if check_port $JSON_SERVER_PORT; then
  echo -e "${GREEN}✓ JSON Server is already running on port $JSON_SERVER_PORT${NC}"
else
  echo -e "${YELLOW}⚠ JSON Server is not running on port $JSON_SERVER_PORT${NC}"
  echo -e "${YELLOW}Please start JSON Server first:${NC}"
  echo -e "  cd json-server && docker-compose up -d"
  echo ""
fi

# Check if .NET Mock API is running
if check_port $MOCK_API_PORT; then
  echo -e "${GREEN}✓ .NET Mock API is already running on port $MOCK_API_PORT${NC}"
else
  echo -e "${YELLOW}⚠ .NET Mock API is not running on port $MOCK_API_PORT${NC}"
  echo -e "${YELLOW}Please start .NET Mock API first${NC}"
  echo ""
fi

# Wait for services to be ready
if check_port $JSON_SERVER_PORT; then
  wait_for_service "http://localhost:$JSON_SERVER_PORT/Companies" "JSON Server" || exit 1
fi

if check_port $MOCK_API_PORT; then
  wait_for_service "http://localhost:$MOCK_API_PORT/health" ".NET Mock API" || exit 1
fi

# Check if BFF is already running
if check_port $BFF_PORT; then
  echo -e "${YELLOW}⚠ BFF is already running on port $BFF_PORT${NC}"
  read -p "Do you want to restart it? (y/n) " -n 1 -r
  echo
  if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${YELLOW}Stopping existing BFF...${NC}"
    pkill -f "node.*dist/index.js" || pkill -f "tsx.*src/index.ts" || true
    sleep 2
  else
    echo -e "${GREEN}BFF is already running. You can test it at http://localhost:$BFF_PORT${NC}"
    exit 0
  fi
fi

# Build BFF if needed
if [ ! -d "dist" ]; then
  echo -e "${YELLOW}Building BFF...${NC}"
  npm run build
fi

# Start BFF
echo -e "${GREEN}Starting BFF on port $BFF_PORT...${NC}"
if [ "$1" == "--dev" ]; then
  echo -e "${YELLOW}Running in development mode (with watch)${NC}"
  npm run dev &
else
  npm start &
fi

BFF_PID=$!

# Wait for BFF to be ready
wait_for_service "http://localhost:$BFF_PORT/health" "BFF" || {
  echo -e "${RED}Failed to start BFF${NC}"
  kill $BFF_PID 2>/dev/null || true
  exit 1
}

echo ""
echo -e "${GREEN}=== BFF is ready for testing! ===${NC}"
echo -e "${GREEN}BFF URL: http://localhost:$BFF_PORT${NC}"
echo -e "${GREEN}Health Check: http://localhost:$BFF_PORT/health${NC}"
echo ""
echo -e "${YELLOW}Test endpoints:${NC}"
echo -e "  GET  http://localhost:$BFF_PORT/api/v1/calls"
echo -e "  GET  http://localhost:$BFF_PORT/api/v1/calls/:callId"
echo -e "  GET  http://localhost:$BFF_PORT/api/v1/companies"
echo -e "  GET  http://localhost:$BFF_PORT/api/v1/statistics"
echo ""
echo -e "${YELLOW}Press Ctrl+C to stop the BFF${NC}"

# Trap Ctrl+C and cleanup
trap "echo -e '\n${YELLOW}Stopping BFF...${NC}'; kill $BFF_PID 2>/dev/null || true; exit" INT TERM

# Wait for BFF process
wait $BFF_PID

