# Markdown Files Cleanup Plan

## Strategy

1. Identify files that are **strictly NOT necessary** (temporary/assessment/notes)
2. Move them to `_archive/` folder (will be gitignored)
3. Update `.gitignore` to:
   - Remove `*.md` exclusion
   - Add `_archive/` folder to ignore
   - Keep all important docs tracked

---

## 📋 Files Classification

### ❌ STRICTLY NOT NECESSARY (Move to `_archive/`)

**Root Level - Temporary Assessment Files (5 files):**

- `HACKATHON_SCORECARD_ASSESSMENT.md` - Temporary evaluation, not needed for judges
- `PRD_COMPLIANCE_ASSESSMENT.md` - Temporary compliance check
- `PRIORITY1_MISSING_10_PERCENT.md` - Temporary status tracking
- `US4_IMPLEMENTATION_COMPLETE.md` - Temporary status tracking
- `FOLDER_STRUCTURE_FEEDBACK.md` - Temporary feedback file

**PRD-Docs - Analysis/Assessment Files (6 files):**

- `PRD-Docs/FRONTEND_COMPLETENESS_ASSESSMENT.md` - Temporary assessment
- `PRD-Docs/FR4_CALL_DETAILS_COMPLIANCE.md` - Temporary compliance check
- `PRD-Docs/UPLOAD_FLOW_READINESS_ASSESSMENT.md` - Temporary assessment
- `PRD-Docs/API_GAPS_ANALYSIS.md` - Analysis notes (not source of truth)
- `PRD-Docs/BFF_ENHANCEMENTS_PLAN.md` - Planning notes (not implementation)
- `PRD-Docs/ADAPTER_LAYER_DESIGN.md` - Design notes (if not final)

**BFF - Test Results (1 file):**

- `aqua-bff/TEST_RESULTS.md` - Temporary test results (can regenerate)

**Total: 12 files to archive**

---

### ✅ NECESSARY (Keep and Track in Git)

**All README Files (4 files):**

- `README.md` - Main project README
- `scripts/README.md` - Scripts documentation
- `json-server/README.md` - JSON Server README
- `aqua-bff/README.md` - BFF README

**AI Tools Documentation (5 files) - CRITICAL FOR SCORING:**

- `docs/AI_TOOLS_USAGE.md`
- `docs/AI_TOOLS_USAGE_PRESENTATION.md`
- `docs/AI_TOOLS_USAGE_SUMMARY.md`
- `docs/ai-tools-examples/GENERAL_PROMPT_TEMPLATES.md`
- `docs/ai-tools-examples/PROMPT_TEMPLATES.md`

**API Documentation (2 files):**

- `API_CONTRACT.md` - API contract (important)
- `aqua-bff/API_DOCUMENTATION.md` - BFF API docs

**PRD Source Documents (4 files) - SOURCE OF TRUTH:**

- `PRD-Docs/Documents/PRD. AQUA MVP. Hackathon Outcome.md`
- `PRD-Docs/Documents/API and Endpoints. AQUA MVP.md`
- `PRD-Docs/Documents/Backlog. AQUA MVP. Current vs wanted state.md`
- `PRD-Docs/Documents/Product Architecture Design. AQUA MVP.md`

**Testing Documentation (6 files):**

- `docs/FR7_MANUAL_TESTING_GUIDE.md`
- `PRD-Docs/BROWSER_TESTING.md`
- `PRD-Docs/INTEGRATION_TESTING_GUIDE.md`
- `aqua-bff/TESTING.md`
- `aqua-bff/BFF_TESTING_GUIDE.md`
- `aqua-bff/test-data-setup.md`

**Feature Documentation (1 file):**

- `docs/FR7_ADMIN_IMPLEMENTATION.md`

**BFF Documentation (5 files):**

- `aqua-bff/CONFIGURATION.md`
- `aqua-bff/QUICK_START.md`
- `aqua-bff/IMPLEMENTATION_SUMMARY.md`
- `aqua-bff/BFF_VS_MOCK_SERVERS.md`

**Technical Guidelines (3 files):**

- `PRD-Docs/ERROR_HANDLING_GUIDELINES.md`
- `PRD-Docs/GIT_COMMIT_RECOMMENDATIONS.md`

**JSON Server Documentation (2 files):**

- `PRD-Docs/JSON Server/README.md`
- `PRD-Docs/JSON Server/json-server/README.md`

**Total: 30 files to keep tracked**

---

## 🎯 Action Plan

### Step 1: Create Archive Folder

```bash
mkdir _archive
```

### Step 2: Move Unnecessary Files

```bash
# Root level assessment files
mv HACKATHON_SCORECARD_ASSESSMENT.md _archive/
mv PRD_COMPLIANCE_ASSESSMENT.md _archive/
mv PRIORITY1_MISSING_10_PERCENT.md _archive/
mv US4_IMPLEMENTATION_COMPLETE.md _archive/
mv FOLDER_STRUCTURE_FEEDBACK.md _archive/

# PRD-Docs assessment files
mv PRD-Docs/FRONTEND_COMPLETENESS_ASSESSMENT.md _archive/
mv PRD-Docs/FR4_CALL_DETAILS_COMPLIANCE.md _archive/
mv PRD-Docs/UPLOAD_FLOW_READINESS_ASSESSMENT.md _archive/
mv PRD-Docs/API_GAPS_ANALYSIS.md _archive/
mv PRD-Docs/BFF_ENHANCEMENTS_PLAN.md _archive/
mv PRD-Docs/ADAPTER_LAYER_DESIGN.md _archive/

# BFF test results
mv aqua-bff/TEST_RESULTS.md _archive/
```

### Step 3: Update .gitignore

```gitignore
# Archive folder (temporary/assessment files)
_archive/

# Keep markdown files tracked (remove *.md exclusion)
# *.md  <-- REMOVE THIS LINE
# !README.md  <-- REMOVE THIS LINE

# Other ignores remain the same
node_modules/
dist/
.env
.env.*
*.log
coverage/
.DS_Store
.idea/
.vscode/
*.txt
*.sh

# Windows alternate data streams
*:Zone.Identifier
**/*:Zone.Identifier
```

---

## 📊 Summary

| Category              | Count  | Action                    |
| --------------------- | ------ | ------------------------- |
| Files to Archive      | 12     | Move to `_archive/`       |
| Files to Keep Tracked | 30     | Keep in current locations |
| **Total**             | **42** |                           |

---

## ✅ Benefits

1. **Cleaner Repository** - Only important docs tracked
2. **Better Organization** - Temporary files archived
3. **Git History Preserved** - Can still access archived files locally
4. **Judges See Important Docs** - All critical documentation visible
5. **No Breaking Changes** - Important files remain accessible

---

## ⚠️ Note

The `_archive/` folder will be ignored by git, but files remain on your local filesystem. If you need them later, they're still there, just not cluttering the repository.
