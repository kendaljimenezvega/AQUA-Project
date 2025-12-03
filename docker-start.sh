#!/bin/bash

# Docker Compose Startup Script for AQUA
# This script helps start all services using Docker Compose

set -e

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}=== AQUA Docker Compose Startup ===${NC}\n"

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
  echo -e "${RED}❌ Docker is not running. Please start Docker Desktop first.${NC}"
  exit 1
fi

echo -e "${GREEN}✓ Docker is running${NC}\n"

# Check if docker-compose is available
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
  echo -e "${RED}❌ Docker Compose is not available.${NC}"
  exit 1
fi

# Determine compose command
if docker compose version &> /dev/null 2>&1; then
  COMPOSE_CMD="docker compose"
else
  COMPOSE_CMD="docker-compose"
fi

# Parse arguments
MODE=${1:-dev}

if [ "$MODE" = "prod" ] || [ "$MODE" = "production" ]; then
  COMPOSE_FILE="docker-compose.yml"
  echo -e "${BLUE}Starting in PRODUCTION mode...${NC}\n"
else
  COMPOSE_FILE="docker-compose.dev.yml"
  echo -e "${BLUE}Starting in DEVELOPMENT mode...${NC}\n"
fi

# Stop existing containers
echo -e "${YELLOW}Stopping existing containers...${NC}"
$COMPOSE_CMD -f $COMPOSE_FILE down 2>/dev/null || true

# Build and start services
echo -e "${YELLOW}Building and starting services...${NC}\n"
$COMPOSE_CMD -f $COMPOSE_FILE up -d --build

# Wait for services to be healthy
echo -e "\n${YELLOW}Waiting for services to be ready...${NC}"
sleep 5

# Check service status
echo -e "\n${GREEN}=== Service Status ===${NC}\n"
$COMPOSE_CMD -f $COMPOSE_FILE ps

# Summary
echo -e "\n${GREEN}=== All Services Started ===${NC}\n"
echo -e "${GREEN}Service URLs:${NC}"
echo -e "  Frontend:    http://localhost:5173"
echo -e "  BFF:         http://localhost:3002"
echo -e "  BFF Health:  http://localhost:3002/health"
echo -e "  JSON Server: http://localhost:3001"
echo -e "  .NET API:    http://localhost:8081"
echo ""
echo -e "${YELLOW}Useful Commands:${NC}"
echo -e "  View logs:    $COMPOSE_CMD -f $COMPOSE_FILE logs -f"
echo -e "  Stop all:     $COMPOSE_CMD -f $COMPOSE_FILE down"
echo -e "  Restart:      $COMPOSE_CMD -f $COMPOSE_FILE restart"
echo ""
echo -e "${BLUE}Open http://localhost:5173 in your browser!${NC}\n"

