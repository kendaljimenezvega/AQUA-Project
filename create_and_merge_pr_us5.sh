#!/bin/bash

# Create and merge PR for US5 - QC Feedback
# This script will create the PR and then merge it into master

set -e

REPO="kendaljimenezvega/AQUA-Project"
BASE="master"
HEAD="feature/US5-qc-feedback"
TITLE="feat(US5): Add QC Feedback (Manual Summary with Coaching Pointers)"
DESCRIPTION_FILE="PR_DESCRIPTION_US5.md"

echo "=========================================="
echo "Creating and Merging PR for US5"
echo "=========================================="
echo ""
echo "Repository: $REPO"
echo "Base: $BASE"
echo "Head: $HEAD"
echo "Title: $TITLE"
echo ""

# Check authentication
AUTHENTICATED=false
PR_NUMBER=""

# Method 1: Try GitHub CLI
if command -v gh > /dev/null 2>&1; then
    if gh auth status > /dev/null 2>&1; then
        echo "✅ GitHub CLI authenticated"
        AUTHENTICATED=true

        # Check if PR already exists
        EXISTING_PR=$(gh pr list --head "$HEAD" --base "$BASE" --repo "$REPO" --json number --jq '.[0].number' 2>/dev/null || echo "")

        if [ -n "$EXISTING_PR" ]; then
            echo "✅ PR #$EXISTING_PR already exists"
            PR_NUMBER="$EXISTING_PR"
        else
            echo "📝 Creating PR..."
            gh pr create \
                --base "$BASE" \
                --head "$HEAD" \
                --title "$TITLE" \
                --body-file "$DESCRIPTION_FILE" \
                --repo "$REPO"

            # Get PR number
            PR_NUMBER=$(gh pr list --head "$HEAD" --base "$BASE" --repo "$REPO" --json number --jq '.[0].number')
            echo "✅ PR #$PR_NUMBER created successfully!"
        fi

        # Merge the PR
        echo ""
        echo "🔄 Merging PR #$PR_NUMBER into $BASE..."
        gh pr merge "$PR_NUMBER" \
            --repo "$REPO" \
            --merge \
            --delete-branch

        echo ""
        echo "✅ PR #$PR_NUMBER merged successfully!"
        echo "✅ Branch $HEAD has been deleted"
        exit 0
    fi
fi

# Method 2: Try with GITHUB_TOKEN
if [ -n "$GITHUB_TOKEN" ]; then
    echo "✅ Using GITHUB_TOKEN..."
    AUTHENTICATED=true

    # Check if PR already exists
    EXISTING_PR=$(curl -s -H "Authorization: token $GITHUB_TOKEN" \
        -H "Accept: application/vnd.github.v3+json" \
        "https://api.github.com/repos/${REPO}/pulls?head=${REPO%/*}:${HEAD}&base=${BASE}" | \
        grep -o '"number":[0-9]*' | head -1 | cut -d':' -f2 || echo "")

    if [ -n "$EXISTING_PR" ]; then
        echo "✅ PR #$EXISTING_PR already exists"
        PR_NUMBER="$EXISTING_PR"
    else
        echo "📝 Creating PR..."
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
            PR_NUMBER=$(echo "$RESPONSE" | grep -o '"number":[0-9]*' | head -1 | cut -d':' -f2)
            PR_URL=$(echo "$RESPONSE" | grep -o '"html_url":"[^"]*"' | cut -d'"' -f4)
            echo "✅ PR #$PR_NUMBER created successfully!"
            echo "🔗 $PR_URL"
        else
            echo "❌ Failed to create PR: $RESPONSE"
            exit 1
        fi
    fi

    # Merge the PR
    echo ""
    echo "🔄 Merging PR #$PR_NUMBER into $BASE..."
    MERGE_RESPONSE=$(curl -s -X PUT \
        -H "Authorization: token $GITHUB_TOKEN" \
        -H "Accept: application/vnd.github.v3+json" \
        "https://api.github.com/repos/${REPO}/pulls/${PR_NUMBER}/merge" \
        -d '{"merge_method": "merge"}')

    if echo "$MERGE_RESPONSE" | grep -q '"merged":true'; then
        echo "✅ PR #$PR_NUMBER merged successfully!"

        # Delete the branch
        echo "🗑️  Deleting branch $HEAD..."
        curl -s -X DELETE \
            -H "Authorization: token $GITHUB_TOKEN" \
            -H "Accept: application/vnd.github.v3+json" \
            "https://api.github.com/repos/${REPO}/git/refs/heads/${HEAD}" > /dev/null
        echo "✅ Branch $HEAD deleted"
        exit 0
    else
        echo "❌ Failed to merge PR: $MERGE_RESPONSE"
        exit 1
    fi
fi

# Fallback: Provide instructions
if [ "$AUTHENTICATED" = false ]; then
    echo "=========================================="
    echo "Authentication Required"
    echo "=========================================="
    echo ""
    echo "To create and merge the PR, you need to authenticate:"
    echo ""
    echo "Option 1: GitHub CLI (Recommended)"
    echo "  1. Run: gh auth login"
    echo "  2. Follow the prompts"
    echo "  3. Run this script again: ./create_and_merge_pr_us5.sh"
    echo ""
    echo "Option 2: Personal Access Token"
    echo "  1. Create a token at: https://github.com/settings/tokens"
    echo "  2. Grant 'repo' permissions"
    echo "  3. Export: export GITHUB_TOKEN=your_token_here"
    echo "  4. Run this script again: ./create_and_merge_pr_us5.sh"
    echo ""
    echo "Option 3: Manual Process"
    echo "  1. Create PR: https://github.com/${REPO}/compare/${BASE}...${HEAD}"
    echo "  2. Copy content from: $DESCRIPTION_FILE"
    echo "  3. Merge the PR manually on GitHub"
    echo ""
    echo "=========================================="
    echo "PR Information"
    echo "=========================================="
    echo ""
    echo "Title: $TITLE"
    echo "Base: $BASE"
    echo "Head: $HEAD"
    echo "Description: $DESCRIPTION_FILE"
    echo ""
    exit 1
fi

