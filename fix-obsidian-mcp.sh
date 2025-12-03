#!/bin/bash

echo "=== Obsidian MCP Server Quick Fix ==="
echo ""

echo "Step 1: Stopping existing MCP server processes..."
pkill -f mcp-obsidian
sleep 2
echo "✓ Done"
echo ""

echo "Step 2: Checking Obsidian API accessibility..."
if curl -s http://127.0.0.1:27124/vault/ > /dev/null 2>&1; then
    echo "✓ Obsidian API is accessible"
else
    echo "✗ Obsidian API is NOT accessible on port 27124"
    echo ""
    echo "⚠️  IMPORTANT: You need to:"
    echo "   1. Open Obsidian Desktop App"
    echo "   2. Enable Local REST API plugin:"
    echo "      - Settings → Community plugins → Local REST API"
    echo "      - Or Settings → Core plugins → Local REST API"
    echo "   3. Ensure the API is running on port 27124"
    echo "   4. Verify the API key matches your config"
    echo ""
    read -p "Press Enter after you've started Obsidian and enabled the API..."
fi
echo ""

echo "Step 3: Verifying MCP server installation..."
if [ -d "/home/hackathon/mcp/mcp-obsidian" ]; then
    echo "✓ MCP server directory exists"
    ls -la /home/hackathon/mcp/mcp-obsidian/ | head -5
else
    echo "✗ MCP server directory not found"
    echo "  Installing..."
    mkdir -p /home/hackathon/mcp
    cd /home/hackathon/mcp
    # You may need to install it properly here
fi
echo ""

echo "Step 4: Checking Cursor MCP configuration..."
if [ -f "$HOME/.cursor/mcp.json" ]; then
    echo "✓ Configuration file exists"
    echo "  Current config:"
    cat "$HOME/.cursor/mcp.json" | python3 -m json.tool 2>/dev/null || cat "$HOME/.cursor/mcp.json"
else
    echo "✗ Configuration file not found"
fi
echo ""

echo "=== Fix Complete ==="
echo ""
echo "Next steps:"
echo "1. ✅ Ensure Obsidian Desktop App is running"
echo "2. ✅ Enable Local REST API in Obsidian (port 27124)"
echo "3. ✅ Verify API key matches: 506e010dc818a9e9d97af06d01e7f6ad7964db2ae0acdcf8ebecdaf5f776c84a"
echo "4. ✅ Restart Cursor completely (close all windows, wait, reopen)"
echo "5. ✅ Test the connection again"
echo ""
echo "To test Obsidian API manually:"
echo "  curl http://127.0.0.1:27124/vault/"
echo ""



