#!/bin/bash

# Alternative: Create PR using GitHub API
# Requires: GITHUB_TOKEN environment variable or GitHub CLI (gh)

REPO="kendaljimenezvega/AQUA-Project"
BASE_BRANCH="master"
HEAD_BRANCH="feature/US4-agent-view"
TITLE="feat(US4): Add Agent read-only view for call details"

# Read PR description
DESCRIPTION=$(cat PR_DESCRIPTION_US4.md)

# Check for GitHub CLI first
if command -v gh > /dev/null 2>&1; then
    echo "Using GitHub CLI (gh)..."
    gh pr create \
        --base "$BASE_BRANCH" \
        --head "$HEAD_BRANCH" \
        --title "$TITLE" \
        --body-file PR_DESCRIPTION_US4.md \
        --repo "$REPO"
    exit $?
fi

# Check for GITHUB_TOKEN
if [ -z "$GITHUB_TOKEN" ]; then
    echo "=========================================="
    echo "GitHub API Method"
    echo "=========================================="
    echo ""
    echo "To create PR via API, you need a GitHub Personal Access Token."
    echo ""
    echo "Option 1: Use GitHub CLI (recommended)"
    echo "  Install: sudo apt install gh"
    echo "  Authenticate: gh auth login"
    echo "  Then run: ./create_pr_api.sh"
    echo ""
    echo "Option 2: Use API with token"
    echo "  Export token: export GITHUB_TOKEN=your_token_here"
    echo "  Then run: ./create_pr_api.sh"
    echo ""
    echo "Option 3: Use web interface (easiest)"
    echo "  Run: ./create_pr.sh"
    echo "  Or visit: https://github.com/${REPO}/compare/${BASE_BRANCH}...${HEAD_BRANCH}"
    echo ""
    exit 1
fi

# Create PR using GitHub API
echo "Creating PR using GitHub API..."

RESPONSE=$(curl -s -X POST \
    -H "Authorization: token $GITHUB_TOKEN" \
    -H "Accept: application/vnd.github.v3+json" \
    "https://api.github.com/repos/${REPO}/pulls" \
    -d "{
        \"title\": \"${TITLE}\",
        \"head\": \"${HEAD_BRANCH}\",
        \"base\": \"${BASE_BRANCH}\",
        \"body\": $(echo "$DESCRIPTION" | jq -Rs .)
    }")

# Check if PR was created
if echo "$RESPONSE" | grep -q '"number"'; then
    PR_NUMBER=$(echo "$RESPONSE" | grep -o '"number":[0-9]*' | grep -o '[0-9]*')
    PR_URL=$(echo "$RESPONSE" | grep -o '"html_url":"[^"]*"' | cut -d'"' -f4)
    echo "✅ Pull Request created successfully!"
    echo "PR #${PR_NUMBER}: ${PR_URL}"
else
    echo "❌ Failed to create PR"
    echo "Response: $RESPONSE"
    exit 1
fi

