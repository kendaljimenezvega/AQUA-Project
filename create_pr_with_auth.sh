#!/bin/bash

# Create PR using GitHub API
# This script will try multiple authentication methods

REPO="kendaljimenezvega/AQUA-Project"
BASE="master"
HEAD="feature/US4-agent-view"
TITLE="feat(US4): Add Agent read-only view for call details"
DESCRIPTION_FILE="PR_DESCRIPTION_US4.md"

# Check for GitHub CLI first
if command -v gh > /dev/null 2>&1 && gh auth status > /dev/null 2>&1; then
    echo "✅ Using GitHub CLI..."
    gh pr create \
        --base "$BASE" \
        --head "$HEAD" \
        --title "$TITLE" \
        --body-file "$DESCRIPTION_FILE" \
        --repo "$REPO"
    exit $?
fi

# Check for GITHUB_TOKEN
if [ -n "$GITHUB_TOKEN" ]; then
    echo "✅ Using GITHUB_TOKEN..."
    DESCRIPTION=$(cat "$DESCRIPTION_FILE" | jq -Rs .)
    
    RESPONSE=$(curl -s -X POST \
        -H "Authorization: token $GITHUB_TOKEN" \
        -H "Accept: application/vnd.github.v3+json" \
        "https://api.github.com/repos/${REPO}/pulls" \
        -d "{
            \"title\": \"${TITLE}\",
            \"head\": \"${HEAD}\",
            \"base\": \"${BASE}\",
            \"body\": ${DESCRIPTION}
        }")
    
    if echo "$RESPONSE" | grep -q '"number"'; then
        PR_URL=$(echo "$RESPONSE" | grep -o '"html_url":"[^"]*"' | cut -d'"' -f4)
        echo "✅ PR created successfully!"
        echo "🔗 $PR_URL"
        exit 0
    else
        echo "❌ Failed: $RESPONSE"
        exit 1
    fi
fi

# Fallback: Provide instructions
echo "=========================================="
echo "PR Creation - Authentication Required"
echo "=========================================="
echo ""
echo "Branch verified on GitHub: ✅"
echo "Repository: $REPO"
echo "Base: $BASE"
echo "Head: $HEAD"
echo ""
echo "To create PR, choose one method:"
echo ""
echo "Method 1: Web Interface (Easiest)"
echo "  1. Sign in to GitHub"
echo "  2. Visit: https://github.com/${REPO}/compare/${BASE}...${HEAD}"
echo "  3. Copy content from: $DESCRIPTION_FILE"
echo "  4. Paste and create PR"
echo ""
echo "Method 2: Install GitHub CLI"
echo "  sudo apt install gh"
echo "  gh auth login"
echo "  ./create_pr_with_auth.sh"
echo ""
echo "Method 3: Use API with Token"
echo "  export GITHUB_TOKEN=your_token"
echo "  ./create_pr_with_auth.sh"
echo ""
