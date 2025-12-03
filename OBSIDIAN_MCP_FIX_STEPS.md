# Steps to Fix Obsidian MCP Server Connection

## Issue Identified
- ✅ Obsidian MCP server is installed and configured
- ✅ Server processes are running
- ❌ Connection to port 27124 is being refused
- ⚠️ **Root Cause**: The Python-based `mcp-obsidian` server uses **stdio transport**, not HTTP/port-based communication

## Solution Steps

### Step 1: Verify Server Configuration

Your current MCP configuration at `~/.cursor/mcp.json`:
```json
{
  "mcpServers": {
    "mcp-obsidian": {
      "command": "/home/hackathon/.local/bin/uv",
      "args": [
        "--directory",
        "/home/hackathon/mcp/mcp-obsidian",
        "run",
        "mcp-obsidian"
      ],
      "env": {
        "OBSIDIAN_API_KEY": "506e010dc818a9e9d97af06d01e7f6ad7964db2ae0acdcf8ebecdaf5f776c84a",
        "OBSIDIAN_HOST": "127.0.0.1",
        "OBSIDIAN_PORT": "27124"
      }
    }
  }
}
```

### Step 2: Check if Obsidian Desktop App is Running

The `mcp-obsidian` server requires the Obsidian desktop app to be running and accessible.

1. **Open Obsidian Desktop App**
   - Make sure Obsidian is installed and running
   - The app should be visible in your taskbar/system tray

2. **Verify Obsidian API is Enabled**
   - Open Obsidian → Settings → Community plugins
   - Ensure "Obsidian URI" or API access is enabled
   - Or check Settings → Core plugins → Local REST API (if available)

### Step 3: Verify API Key and Connection

The API key in your config should match the one in Obsidian:

1. **In Obsidian Desktop App:**
   - Go to Settings → Community plugins → Local REST API
   - Or check Settings → Core plugins
   - Note the API key (should match: `506e010dc818a9e9d97af06d01e7f6ad7964db2ae0acdcf8ebecdaf5f776c84a`)

2. **Test the connection manually:**
```bash
curl http://127.0.0.1:27124/vault/ 2>&1 | head -20
```

### Step 4: Restart the MCP Server

1. **Kill existing processes:**
```bash
pkill -f mcp-obsidian
```

2. **Restart Cursor completely**
   - Close all Cursor windows
   - Wait a few seconds
   - Reopen Cursor
   - The MCP server should restart automatically

### Step 5: Check Cursor MCP Status

1. **In Cursor:**
   - Open Command Palette (`Ctrl+Shift+P` or `Cmd+Shift+P`)
   - Search for "MCP" or "Model Context Protocol"
   - Check the status of `mcp-obsidian` server
   - Look for any error messages

2. **Check Developer Console:**
   - Help → Toggle Developer Tools
   - Go to Console tab
   - Look for MCP-related errors or warnings

### Step 6: Verify Server Installation

Check if the server directory exists and is properly set up:

```bash
ls -la /home/hackathon/mcp/mcp-obsidian/
```

If the directory doesn't exist or is incomplete:
```bash
# Install/reinstall the server
pip install mcp-obsidian
# or
uv pip install mcp-obsidian
```

### Step 7: Alternative Configuration

If stdio transport isn't working, you might need to configure it differently. However, MCP servers typically use stdio, so the current config should work.

**Important Note**: MCP servers communicate via **stdio** (standard input/output), not HTTP ports. The `OBSIDIAN_PORT` in your config is for the Obsidian REST API, not the MCP server itself.

### Step 8: Test the Fix

After restarting Cursor, try accessing the Obsidian MCP tools again. The connection should work if:
- ✅ Obsidian desktop app is running
- ✅ API key is correct
- ✅ Cursor has been restarted
- ✅ MCP server processes are running

## Quick Fix Checklist

- [ ] Obsidian desktop app is running
- [ ] API key in config matches Obsidian settings
- [ ] Killed old MCP processes: `pkill -f mcp-obsidian`
- [ ] Restarted Cursor completely
- [ ] Checked Cursor MCP status panel
- [ ] Reviewed Cursor developer console for errors

## Troubleshooting Commands

```bash
# Check if server processes are running
ps aux | grep mcp-obsidian

# Kill all mcp-obsidian processes
pkill -f mcp-obsidian

# Check if Obsidian is accessible
curl http://127.0.0.1:27124/vault/ 2>&1

# Verify server installation
ls -la /home/hackathon/mcp/mcp-obsidian/

# Check Cursor MCP config
cat ~/.cursor/mcp.json
```

## If Still Not Working

1. **Check Obsidian Logs:**
   - In Obsidian: Help → Show Log Files
   - Look for API-related errors

2. **Reinstall the MCP Server:**
```bash
cd /home/hackathon/mcp/mcp-obsidian
uv sync
# or
pip install --upgrade mcp-obsidian
```

3. **Try a Different API Key:**
   - Generate a new API key in Obsidian
   - Update `~/.cursor/mcp.json` with the new key
   - Restart Cursor

4. **Check Firewall/Security:**
   - Ensure localhost connections aren't blocked
   - Check if any security software is interfering
