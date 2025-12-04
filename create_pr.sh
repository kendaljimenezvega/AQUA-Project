#!/bin/bash

# Script to create PR for US4
# This will open GitHub in your browser with PR creation page

REPO="kendaljimenezvega/AQUA-Project"
BASE_BRANCH="master"
HEAD_BRANCH="feature/US4-agent-view"
TITLE="feat(US4): Add Agent read-only view for call details"

# Read PR description
DESCRIPTION=$(cat PR_DESCRIPTION_US4.md)

# URL encode the description (basic encoding)
DESCRIPTION_ENCODED=$(echo "$DESCRIPTION" | sed 's/ /%20/g' | sed 's/#/%23/g' | sed 's/&/%26/g' | sed 's/+/%2B/g' | sed 's/=/%3D/g')

# Create PR URL
PR_URL="https://github.com/${REPO}/compare/${BASE_BRANCH}...${HEAD_BRANCH}?expand=1&title=${TITLE// /%20}"

echo "=========================================="
echo "Creating Pull Request for US4"
echo "=========================================="
echo ""
echo "Repository: ${REPO}"
echo "Base branch: ${BASE_BRANCH}"
echo "Head branch: ${HEAD_BRANCH}"
echo "Title: ${TITLE}"
echo ""
echo "Opening browser..."
echo ""
echo "If browser doesn't open, use this URL:"
echo "${PR_URL}"
echo ""
echo "PR Description is in: PR_DESCRIPTION_US4.md"
echo "Copy the content and paste it in the PR description field"
echo ""

# Try to open browser (works on most Linux systems)
if command -v xdg-open > /dev/null; then
    xdg-open "${PR_URL}" 2>/dev/null &
elif command -v gnome-open > /dev/null; then
    gnome-open "${PR_URL}" 2>/dev/null &
elif command -v open > /dev/null; then
    open "${PR_URL}" 2>/dev/null &
else
    echo "Could not open browser automatically."
    echo "Please open this URL manually:"
    echo "${PR_URL}"
fi

echo ""
echo "After the page opens:"
echo "1. Copy the content from PR_DESCRIPTION_US4.md"
echo "2. Paste it in the PR description field"
echo "3. Click 'Create pull request'"
echo ""

