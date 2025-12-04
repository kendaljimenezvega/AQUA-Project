#!/bin/bash

echo "=== Starting Obsidian MCP Server ==="
echo ""

# Set environment variables from config
# Load from .env file if it exists, otherwise use defaults
if [ -f .env ]; then
  export $(grep -v '^#' .env | xargs)
fi

# Use environment variables with defaults
export OBSIDIAN_API_KEY="${OBSIDIAN_API_KEY:-}"
export OBSIDIAN_HOST="${OBSIDIAN_HOST:-127.0.0.1}"
export OBSIDIAN_PORT="${OBSIDIAN_PORT:-27124}"

echo "Environment variables set:"
echo "  OBSIDIAN_API_KEY: ${OBSIDIAN_API_KEY:0:20}..."
echo "  OBSIDIAN_HOST: $OBSIDIAN_HOST"
echo "  OBSIDIAN_PORT: $OBSIDIAN_PORT"
echo ""

echo "Testing Obsidian API connection..."
if curl -s -f http://127.0.0.1:27124/ > /dev/null 2>&1; then
    echo "✓ Obsidian API is accessible"
else
    echo "⚠️  Warning: Obsidian API may not be accessible on port 27124"
    echo "   Make sure Obsidian Desktop App is running with Local REST API enabled"
fi
echo ""

echo "MCP Server Configuration:"
echo "  Command: /home/hackathon/.local/bin/uv"
echo "  Directory: /home/hackathon/mcp/mcp-obsidian"
echo "  Executable: mcp-obsidian"
echo ""

echo "⚠️  IMPORTANT: MCP servers are managed by Cursor via stdio communication."
echo "   They cannot run as standalone processes."
echo ""
echo "✅ To start the MCP server:"
echo "   1. The configuration in ~/.cursor/mcp.json is correct"
echo "   2. Restart Cursor completely (close all windows, wait, reopen)"
echo "   3. Cursor will automatically start the MCP server with the correct environment"
echo ""
echo "The MCP server will communicate with Cursor via stdio, not as a background process."
echo ""



