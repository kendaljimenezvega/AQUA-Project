# Branch Strategy for Cleanup/Restructuring

## Current Branch
**Branch:** `cleanup/project-structure-organization`
**Created from:** `master`
**Purpose:** Organize project structure, move files, update .gitignore

---

## Why a Separate Branch?

✅ **Safe experimentation** - Can test changes without affecting master
✅ **Easy rollback** - Can discard branch if something goes wrong
✅ **Clean history** - All restructuring commits grouped together
✅ **Review before merge** - Can review all changes before merging to master
✅ **Non-breaking** - Master remains stable during cleanup

---

## Work Plan

### Phase 1: Archive Unnecessary Files ✅
- [x] Create `_archive/` folder
- [x] Move 12 temporary/assessment files
- [ ] Verify files moved correctly

### Phase 2: Update .gitignore
- [ ] Remove `*.md` exclusion
- [ ] Add `_archive/` to ignore
- [ ] Test that important docs are tracked

### Phase 3: Organize Documentation
- [ ] Create `docs/` subdirectories if needed
- [ ] Move any remaining root-level docs
- [ ] Update README references

### Phase 4: Verify & Test
- [ ] Verify all important docs tracked
- [ ] Test that archive is ignored
- [ ] Check no broken links/references
- [ ] Run build/test to ensure nothing broken

### Phase 5: Commit & Merge
- [ ] Commit all changes with clear message
- [ ] Review changes: `git diff master`
- [ ] Merge to master (or create PR if using PR workflow)

---

## Commit Strategy

### Recommended Commit Messages

```bash
# Main restructuring commit
git commit -m "refactor(project): reorganize project structure and documentation

- Move temporary assessment files to _archive/ folder
- Update .gitignore to track important markdown files
- Archive 12 unnecessary files (assessments, status tracking)
- Keep 30 important documentation files tracked in git

Files archived:
- Root level assessment files (5)
- PRD-Docs analysis files (6)
- BFF test results (1)

All important documentation (README, AI tools docs, API docs, PRD docs, testing guides) now tracked in git."
```

---

## Testing Checklist

Before merging to master:

- [ ] `git status` shows expected files
- [ ] `_archive/` folder is ignored
- [ ] Important `.md` files are tracked
- [ ] `npm run build` succeeds
- [ ] `npm run type-check` passes
- [ ] `npm test` passes (if applicable)
- [ ] No broken imports/references
- [ ] README still accurate

---

## Merge Strategy

### Option 1: Direct Merge (if working solo)
```bash
git checkout master
git merge cleanup/project-structure-organization
git push origin master
```

### Option 2: Squash Merge (cleaner history)
```bash
git checkout master
git merge --squash cleanup/project-structure-organization
git commit -m "refactor(project): reorganize project structure and documentation"
git push origin master
```

### Option 3: Create PR (if using PR workflow)
- Push branch: `git push origin cleanup/project-structure-organization`
- Create PR on GitHub/GitLab
- Review and merge through UI

---

## Rollback Plan

If something goes wrong:

```bash
# Discard all changes and go back to master
git checkout master
git branch -D cleanup/project-structure-organization

# Or keep branch but reset to master
git checkout cleanup/project-structure-organization
git reset --hard master
```

---

## Current Status

**Branch:** `cleanup/project-structure-organization`
**Status:** In progress
**Next Step:** Update .gitignore and verify file tracking

---

## Files Changed

### Moved to Archive
- 12 files moved to `_archive/` folder

### To Be Updated
- `.gitignore` - Remove `*.md` exclusion, add `_archive/`

### To Be Tracked
- ~30 important markdown files will be tracked after .gitignore update

---

## Notes

- Archive folder (`_archive/`) will be ignored by git
- Files remain on local filesystem for reference
- All important documentation will be tracked in git
- No code changes, only file organization

