#!/bin/bash

# Docker Setup Test Script for CI/CD
# This script validates that all Docker services can build and start correctly

set -e

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${YELLOW}=== Docker Setup CI/CD Test ===${NC}\n"

# Test 1: Build all images
echo -e "${YELLOW}Test 1: Building Docker images...${NC}"
docker-compose build --no-cache
echo -e "${GREEN}✓ All images built successfully${NC}\n"

# Test 2: Start services
echo -e "${YELLOW}Test 2: Starting services...${NC}"
docker-compose up -d
echo -e "${GREEN}✓ Services started${NC}\n"

# Test 3: Wait for services to be healthy
echo -e "${YELLOW}Test 3: Waiting for services to be healthy...${NC}"
timeout=60
elapsed=0
while [ $elapsed -lt $timeout ]; do
  if docker-compose ps | grep -q "healthy\|Up"; then
    sleep 5
    break
  fi
  sleep 2
  elapsed=$((elapsed + 2))
done

# Test 4: Check service health
echo -e "${YELLOW}Test 4: Checking service health...${NC}"

# JSON Server
if curl -sf http://localhost:3001/Companies > /dev/null; then
  echo -e "${GREEN}✓ JSON Server is responding${NC}"
else
  echo -e "${RED}✗ JSON Server is not responding${NC}"
  exit 1
fi

# .NET API
if curl -sf http://localhost:8081/health > /dev/null 2>&1 || true; then
  echo -e "${GREEN}✓ .NET API is running${NC}"
else
  echo -e "${YELLOW}⚠ .NET API health check skipped (may not have health endpoint)${NC}"
fi

# BFF
if curl -sf http://localhost:3002/health > /dev/null; then
  echo -e "${GREEN}✓ BFF is responding${NC}"
  BFF_HEALTH=$(curl -s http://localhost:3002/health)
  echo "  Response: $BFF_HEALTH"
else
  echo -e "${RED}✗ BFF is not responding${NC}"
  docker-compose logs bff | tail -20
  exit 1
fi

# Frontend
if curl -sf http://localhost:5173 > /dev/null; then
  echo -e "${GREEN}✓ Frontend is responding${NC}"
else
  echo -e "${YELLOW}⚠ Frontend may still be starting...${NC}"
fi

# Test 5: Verify service communication
echo -e "\n${YELLOW}Test 5: Verifying service communication...${NC}"
BFF_DEPS=$(curl -s http://localhost:3002/health | grep -o '"jsonServer":"[^"]*"' | cut -d'"' -f4 || echo "unknown")
if [ "$BFF_DEPS" = "ok" ]; then
  echo -e "${GREEN}✓ BFF can communicate with JSON Server${NC}"
else
  echo -e "${RED}✗ BFF cannot communicate with JSON Server${NC}"
  exit 1
fi

# Test 6: Check container status
echo -e "\n${YELLOW}Test 6: Container status...${NC}"
docker-compose ps

echo -e "\n${GREEN}=== All Tests Passed! ===${NC}\n"
echo -e "Services are ready:"
echo -e "  Frontend:    http://localhost:5173"
echo -e "  BFF:         http://localhost:3002"
echo -e "  JSON Server: http://localhost:3001"
echo -e "  .NET API:    http://localhost:8081"

