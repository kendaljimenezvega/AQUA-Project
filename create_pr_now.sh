#!/bin/bash

# Create PR for US4 - Automated script
# This script will try multiple methods to create the PR

set -e

REPO="kendaljimenezvega/AQUA-Project"
BASE="master"
HEAD="feature/US4-agent-view"
TITLE="feat(US4): Add Agent read-only view for call details"
DESCRIPTION_FILE="PR_DESCRIPTION_US4.md"

echo "=========================================="
echo "Creating Pull Request for US4"
echo "=========================================="
echo ""
echo "Repository: $REPO"
echo "Base: $BASE"
echo "Head: $HEAD"
echo ""

# Method 1: Try GitHub CLI
if command -v gh > /dev/null 2>&1; then
    if gh auth status > /dev/null 2>&1; then
        echo "✅ Using GitHub CLI..."
        gh pr create \
            --base "$BASE" \
            --head "$HEAD" \
            --title "$TITLE" \
            --body-file "$DESCRIPTION_FILE" \
            --repo "$REPO"
        echo ""
        echo "✅ PR created successfully!"
        exit 0
    else
        echo "⚠️  GitHub CLI found but not authenticated"
        echo "   Run: gh auth login"
    fi
fi

# Method 2: Try with GITHUB_TOKEN
if [ -n "$GITHUB_TOKEN" ]; then
    echo "✅ Using GITHUB_TOKEN..."

    if ! command -v jq > /dev/null 2>&1; then
        echo "❌ jq is required for API method. Installing..."
        # Try to install jq (may require sudo)
        if command -v apt-get > /dev/null 2>&1; then
            echo "   Please run: sudo apt-get install -y jq"
            echo "   Then run this script again"
        else
            echo "   Please install jq manually"
        fi
        exit 1
    fi

    DESCRIPTION=$(cat "$DESCRIPTION_FILE" | jq -Rs .)

    RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
        -H "Authorization: token $GITHUB_TOKEN" \
        -H "Accept: application/vnd.github.v3+json" \
        "https://api.github.com/repos/${REPO}/pulls" \
        -d "{
            \"title\": \"${TITLE}\",
            \"head\": \"${HEAD}\",
            \"base\": \"${BASE}\",
            \"body\": ${DESCRIPTION}
        }")

    HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
    BODY=$(echo "$RESPONSE" | sed '$d')

    if [ "$HTTP_CODE" = "201" ]; then
        PR_URL=$(echo "$BODY" | jq -r '.html_url')
        echo "✅ PR created successfully!"
        echo "🔗 $PR_URL"
        exit 0
    else
        echo "❌ Failed to create PR (HTTP $HTTP_CODE)"
        echo "$BODY" | jq -r '.message // .' 2>/dev/null || echo "$BODY"
        exit 1
    fi
fi

# Method 3: Fallback - Open browser
echo "=========================================="
echo "No authentication found"
echo "=========================================="
echo ""
echo "Opening browser to create PR manually..."
echo ""
echo "PR Details:"
echo "  Title: $TITLE"
echo "  Description: See $DESCRIPTION_FILE"
echo ""
echo "URL: https://github.com/${REPO}/compare/${BASE}...${HEAD}?expand=1"
echo ""

# Try to open browser
PR_URL="https://github.com/${REPO}/compare/${BASE}...${HEAD}?expand=1&title=$(echo "${TITLE}" | sed 's/ /%20/g')"

if command -v xdg-open > /dev/null 2>&1; then
    xdg-open "$PR_URL"
elif command -v open > /dev/null 2>&1; then
    open "$PR_URL"
elif command -v sensible-browser > /dev/null 2>&1; then
    sensible-browser "$PR_URL"
else
    echo "Please open this URL in your browser:"
    echo "$PR_URL"
fi

echo ""
echo "Instructions:"
echo "1. Sign in to GitHub if prompted"
echo "2. Copy content from: $DESCRIPTION_FILE"
echo "3. Paste into PR description field"
echo "4. Click 'Create pull request'"
echo ""

exit 0

