#!/bin/bash

echo "=== Obsidian MCP Server Diagnostic Script ==="
echo ""

echo "1. Checking Node.js and npm..."
node --version
npm --version
echo ""

echo "2. Checking if Obsidian MCP server is installed globally..."
if npm list -g @modelcontextprotocol/server-obsidian 2>/dev/null | grep -q "@modelcontextprotocol/server-obsidian"; then
    echo "✓ Obsidian MCP server is installed globally"
    npm list -g @modelcontextprotocol/server-obsidian
else
    echo "✗ Obsidian MCP server is NOT installed globally"
    echo "  Install with: npm install -g @modelcontextprotocol/server-obsidian"
fi
echo ""

echo "3. Checking if port 27124 is in use..."
if lsof -i :27124 2>/dev/null || netstat -tuln 2>/dev/null | grep -q ":27124"; then
    echo "✓ Port 27124 is in use (server might be running)"
    lsof -i :27124 2>/dev/null || netstat -tuln 2>/dev/null | grep ":27124"
else
    echo "✗ Port 27124 is not in use (server is not running)"
fi
echo ""

echo "4. Checking for running MCP/Obsidian processes..."
ps aux | grep -E "(mcp|obsidian)" | grep -v grep || echo "No MCP/Obsidian processes found"
echo ""

echo "5. Checking for Obsidian vault in common locations..."
COMMON_VAULTS=(
    "$HOME/Documents/Obsidian"
    "$HOME/.obsidian"
    "$HOME/obsidian"
    "$HOME/vault"
    "$HOME/Documents/vault"
)

for vault in "${COMMON_VAULTS[@]}"; do
    if [ -d "$vault" ] && [ -f "$vault/.obsidian/config.json" ]; then
        echo "✓ Found Obsidian vault at: $vault"
    fi
done
echo ""

echo "6. Testing npx availability..."
if command -v npx &> /dev/null; then
    echo "✓ npx is available"
    echo "  Testing: npx -y @modelcontextprotocol/server-obsidian --help"
    timeout 5 npx -y @modelcontextprotocol/server-obsidian --help 2>&1 | head -5 || echo "  (Command timed out or failed - this is normal if server needs vault path)"
else
    echo "✗ npx is not available"
fi
echo ""

echo "7. Checking Cursor configuration locations..."
CURSOR_CONFIGS=(
    "$HOME/.cursor/mcp.json"
    "$HOME/.config/Cursor/User/mcp.json"
    "$HOME/Library/Application Support/Cursor/User/mcp.json"
)

for config in "${CURSOR_CONFIGS[@]}"; do
    if [ -f "$config" ]; then
        echo "✓ Found Cursor MCP config at: $config"
        echo "  Contents:"
        cat "$config" | head -20
        echo ""
    fi
done
echo ""

echo "=== Diagnostic Complete ==="
echo ""
echo "Next steps:"
echo "1. If server is not installed: npm install -g @modelcontextprotocol/server-obsidian"
echo "2. Configure MCP settings in Cursor with your Obsidian vault path"
echo "3. Restart Cursor completely"
echo "4. Run this script again to verify"



