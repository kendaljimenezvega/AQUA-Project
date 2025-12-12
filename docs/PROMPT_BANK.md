# Prompt Bank

AI-assisted development prompts for AQUA MVP using Cursor's Plan, Build, and Debug modes.

## Plan Mode

### Task Breakdown

```
Reference the AQUA project vault in Obsidian and create a plan for story [STORY_NUMBER].
Story: [STORY_NUMBER] - [Story Title]
Acceptance Criteria: [List criteria]
Plan: Break down into tasks, identify files, dependencies, implementation order.
Reference: [Feature path]
```

### Feature Planning

```
Reference the AQUA project vault in Obsidian and plan [FeatureName] from story [STORY_NUMBER].
Review: PRD and API contract
Deliverables: Components, state, API, tests
Reference: [Feature paths]
```

## Build Mode

### Component

```
Reference the AQUA project vault in Obsidian and create [ComponentName] for task [TASK_NUMBER] from story [STORY_NUMBER].
Location: src/features/[feature]/components/[ComponentName].tsx
Functionality: [Describe]
Props: [List]
Reference: src/features/calls/components/CallDetail.tsx
```

### API Integration

```
Reference the AQUA project vault in Obsidian and implement API for task [TASK_NUMBER] from story [STORY_NUMBER].
Endpoint: [From "API and Endpoints. AQUA MVP.md"]
Method: [GET/POST/PUT/DELETE]
Files: src/api/[file].ts, src/types/
Integration: [Component/hook]
```

### Hook

```
Reference the AQUA project vault in Obsidian and create use[HookName] for task [TASK_NUMBER] from story [STORY_NUMBER].
Location: src/features/[feature]/hooks/use[HookName].ts
Returns: [List]
Reference: src/features/calls/hooks/useQCFeedback.ts
```

### Test Generation

```
Reference the AQUA project vault in Obsidian and write tests for [ComponentName/HookName] from task [TASK_NUMBER] in story [STORY_NUMBER].
Coverage: Rendering, interactions, loading/error, accessibility, edge cases
Location: [Test file path]
Reference: src/features/calls/components/__tests__/CallDetail.tabs-keyboard.test.tsx
```

## Debug Mode

### Bug Investigation

```
Reference the AQUA project vault in Obsidian and debug task [TASK_NUMBER] from story [STORY_NUMBER].
Issue: Expected [X], Actual [Y], Error [message]
Steps: [List]
Files: [File 1], [File 2]
Reference: [Similar code]
```

### TypeScript Error

```
Reference the AQUA project vault in Obsidian and fix TypeScript errors in task [TASK_NUMBER] from story [STORY_NUMBER].
File: [Path]
Error: [Paste]
Types: [Type 1] - [Location]
Reference: [File path]
```

### Runtime Bug

```
Reference the AQUA project vault in Obsidian and fix runtime bug in task [TASK_NUMBER] from story [STORY_NUMBER].
Issue: [Description]
Expected: [X], Actual: [Y], Error: [message]
Code: [Paste]
Files: [List]
```

## Quick Reference

**Plan** → Task Breakdown, Feature Planning | **Build** → Component, API Integration, Hook, Test Generation | **Debug** → Bug Investigation, TypeScript Error, Runtime Bug

**Placeholders:** `[STORY_NUMBER]`, `[TASK_NUMBER]`, `[ComponentName]`, `[feature]` | **Obsidian:** PRD, API, Backlog

**Version**: 1.0 | **Project**: AQUA MVP Hackathon
