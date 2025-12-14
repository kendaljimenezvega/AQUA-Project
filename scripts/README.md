# Branch Management Scripts

Quick scripts to manage multiple branches when working with multiple Cursor agents.

## Setup

Scripts are already executable. If needed:
```bash
chmod +x scripts/*.sh
```

## Quick Reference

### Check Branch Status
```bash
npm run branch:status
# or
./scripts/branch-track.sh status
```

### Switch to a Branch
```bash
npm run branch:switch feature/US2-analytics
# or
./scripts/branch-switch.sh feature/US2-analytics
```

### Sync Current Branch with Main
```bash
npm run branch:sync
# or
./scripts/branch-sync.sh rebase
```

### Check for Conflicts
```bash
npm run branch:conflicts
# or
./scripts/branch-track.sh conflicts
```

### Quick Commit
```bash
./scripts/quick-commit.sh feat "add new feature"
./scripts/quick-commit.sh fix "bug fix" --skip-check
```

## Scripts

- **branch-track.sh** - Track and monitor all feature branches
- **branch-switch.sh** - Quick branch switching with auto-sync
- **branch-sync.sh** - Sync current branch with main
- **quick-commit.sh** - Fast commits with optional type checking

See `MULTI_AGENT_WORKFLOW.md` for detailed usage.










