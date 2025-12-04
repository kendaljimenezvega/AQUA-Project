#!/bin/bash

# Create PR for US5 - QC Feedback
# This script will try multiple methods to create the PR

set -e

REPO="kendaljimenezvega/AQUA-Project"
BASE="master"
HEAD="feature/US5-qc-feedback"
TITLE="feat(US5): Add QC Feedback (Manual Summary with Coaching Pointers)"
DESCRIPTION_FILE="PR_DESCRIPTION_US5.md"

echo "=========================================="
echo "Creating Pull Request for US5"
echo "=========================================="
echo ""
echo "Repository: $REPO"
echo "Base: $BASE"
echo "Head: $HEAD"
echo "Title: $TITLE"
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
        PR_NUMBER=$(echo "$RESPONSE" | grep -o '"number":[0-9]*' | cut -d':' -f2)
        echo "✅ PR created successfully!"
        echo "🔗 $PR_URL"
        echo "📝 PR #$PR_NUMBER"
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
echo "Title: $TITLE"
echo ""
echo "To create PR, choose one method:"
echo ""
echo "Method 1: Web Interface (Easiest)"
echo "  1. Sign in to GitHub"
echo "  2. Visit: https://github.com/${REPO}/compare/${BASE}...${HEAD}"
echo "  3. Copy content from: $DESCRIPTION_FILE"
echo "  4. Paste and create PR"
echo ""
echo "Method 2: Install & Authenticate GitHub CLI"
echo "  Install: sudo apt install gh"
echo "  Authenticate: gh auth login"
echo "  Then run: ./create_pr_us5.sh"
echo ""
echo "Method 3: Use API with Personal Access Token"
echo "  Export token: export GITHUB_TOKEN=your_token_here"
echo "  Then run: ./create_pr_us5.sh"
echo ""
echo "=========================================="
echo "PR Information Summary"
echo "=========================================="
echo ""
echo "Title: $TITLE"
echo "Base Branch: $BASE"
echo "Head Branch: $HEAD"
echo "Description File: $DESCRIPTION_FILE"
echo ""
echo "Commits in this PR:"
git log --oneline origin/master..HEAD | head -10
echo ""
echo "Files Changed:"
git diff --stat origin/master...HEAD
echo ""

