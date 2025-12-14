# AI Tools Usage - Prompt Templates

This document contains proven prompt templates that worked well during AQUA MVP development. Use these as starting points and adapt them to your specific needs.

---

## Component Generation Templates

### Basic Component Template

```
Create a React component called [ComponentName] in src/features/[feature]/components/ that:
- Uses TypeScript with proper types from src/types/
- Uses shadcn/ui components from src/components/ui/
- Implements [specific functionality]
- Includes proper error handling using handleApiError from src/api/client
- Is accessible with ARIA labels and keyboard navigation
- Follows the pattern used in [similar component file]
- Includes loading and error states
- Uses Zustand for state management if needed
```

### Complex Component with Tabs Template

```
Create a React component called [ComponentName] with multiple tabs:
- Tab structure: [list of tabs]
- Each tab should be accessible with ARIA roles (tablist, tab, tabpanel)
- Keyboard navigation: Arrow keys to switch tabs, Enter/Space to activate
- Role-based rendering: [describe role logic]
- State management: [describe state needs]
- Follow the pattern in src/features/calls/components/CallDetail.tsx
- Include proper TypeScript types
- Add loading and error states
```

### Form Component Template

```
Create a React form component called [ComponentName] that:
- Uses react-hook-form with Zod validation
- Includes fields: [list fields]
- Validation rules: [describe validation]
- Error handling: Display validation errors clearly
- Submit handler: [describe submit logic]
- Loading state during submission
- Success/error feedback
- Follows the pattern in [similar form component]
- Is accessible with proper labels and ARIA attributes
```

---

## Hook Creation Templates

### API Hook Template

```
Create a custom React hook called use[HookName] in src/features/[feature]/hooks/ that:
- Fetches data from [API endpoint] using [API function]
- Manages loading, error, and data states
- Handles API errors using handleApiError
- Checks if endpoint is available (for conditional features)
- Returns: { data, loading, error, refetch, isEndpointAvailable }
- Follows the pattern in src/features/calls/hooks/useQCFeedback.ts
- Includes proper TypeScript types
- Is testable and well-documented
```

### State Management Hook Template

```
Create a custom React hook called use[HookName] that:
- Manages [specific state/functionality]
- Uses useState/useReducer for state
- Includes side effects with useEffect if needed
- Handles edge cases: [list edge cases]
- Returns: { [state values], [action functions] }
- Follows the pattern in [similar hook]
- Includes proper TypeScript types
- Is memoized if needed for performance
```

### Form Hook Template

```
Create a custom React hook called use[FormName]Form that:
- Uses react-hook-form with Zod schema
- Validation schema: [describe validation]
- Default values: [describe defaults]
- Submit handler: [describe submit logic]
- Error handling: [describe error handling]
- Returns: { form methods, handleSubmit, loading, error }
- Follows the pattern in [similar form hook]
- Includes proper TypeScript types
```

---

## Test Writing Templates

### Component Test Template

```
Write comprehensive tests for [ComponentName] in src/features/[feature]/__tests__/ that:
- Test component rendering with different props
- Test user interactions (clicks, form inputs, etc.)
- Test loading and error states
- Test accessibility (ARIA attributes, keyboard navigation)
- Use proper mocking for API calls and dependencies
- Follow the test structure in src/features/calls/components/__tests__/CallDetail.tabs-keyboard.test.tsx
- Use Vitest and @testing-library/react
- Include edge cases and error scenarios
```

### Hook Test Template

```
Write comprehensive tests for use[HookName] hook that:
- Test all return values and functions
- Test loading states
- Test error handling
- Test edge cases: [list edge cases]
- Mock API calls properly
- Test endpoint availability checking (if applicable)
- Follow the test structure in src/features/calls/hooks/__tests__/useQCFeedback.test.ts
- Use Vitest and React Testing Library hooks
- Test cleanup and side effects
```

### Accessibility Test Template

```
Write accessibility tests for [ComponentName] that verify:
- ARIA labels and roles are present and correct
- Keyboard navigation works (Tab, Enter, Space, Arrow keys)
- Focus management is correct
- Screen reader announcements work (aria-live regions)
- No keyboard traps
- Logical tab order
- Follow the test structure in src/features/calls/components/__tests__/CallDetail.tabs-keyboard.test.tsx
- Use @testing-library/jest-dom matchers
- Test with different user roles if applicable
```

### Integration Test Template

```
Write integration tests for [feature/flow] that:
- Test the complete user flow: [describe flow]
- Test API integration with proper mocking
- Test state management across components
- Test error scenarios
- Test edge cases
- Follow the test structure in src/features/calls/__tests__/request-id.integration.test.tsx
- Use Vitest and @testing-library/react
- Test real user interactions
```

### E2E Test Template

```
Write E2E tests for [feature/flow] using Playwright that:
- Test the complete user journey: [describe journey]
- Test in [browser(s)]
- Test accessibility basics (keyboard navigation, screen reader)
- Test error scenarios
- Use proper selectors and data-testid attributes
- Follow the test structure in tests/e2e/smoke.spec.ts
- Include proper waits and assertions
```

---

## Utility Function Templates

### Pure Function Template

```
Create a pure function called [functionName] in src/lib/ that:
- Takes parameters: [list parameters with types]
- Returns: [return type]
- Handles edge cases: [list edge cases]
- Is fully typed with TypeScript
- Has no side effects
- Follows the pattern in src/lib/score-calculations.ts
- Includes JSDoc comments
- Is easily testable
```

### Data Transformation Template

```
Create a data transformation function that:
- Transforms [input type] to [output type]
- Handles edge cases: [list edge cases]
- Validates input data
- Returns properly typed output
- Follows the pattern in [similar transformation function]
- Includes error handling for invalid input
- Is fully typed with TypeScript
```

---

## Refactoring Templates

### Component Refactoring Template

```
Refactor [ComponentName] to:
- Extract [specific part] into a separate component
- Improve [specific aspect: performance, maintainability, readability]
- Maintain all existing functionality
- Update all related files and imports
- Ensure all tests still pass
- Follow our feature-based architecture
- Match existing code patterns
```

### Code Organization Template

```
Refactor [file/component] to improve organization:
- Extract reusable logic into custom hooks
- Extract UI components into separate files
- Improve file structure following our architecture
- Maintain all functionality and tests
- Update all imports
- Ensure type safety throughout
```

### Performance Optimization Template

```
Optimize [ComponentName] for performance:
- Add proper memoization (useMemo, useCallback)
- Implement lazy loading if applicable
- Optimize re-renders
- Maintain all functionality and tests
- Follow React best practices
- Measure performance improvements
```

---

## Bug Fixing Templates

### TypeScript Error Template

```
Fix this TypeScript error: [error message]

Current code:
[code snippet]

Error details:
[error details]

Context:
- File: [file path]
- Related types: [type definitions]
- Similar working code: [similar code that works]

Suggest a fix that:
- Maintains type safety
- Matches our existing patterns
- Doesn't break existing functionality
```

### Runtime Bug Template

```
Debug this runtime bug:

Issue: [describe the bug]
Expected behavior: [what should happen]
Actual behavior: [what actually happens]
Error message: [if any]

Current code:
[relevant code snippet]

Context:
- Component/function: [name]
- Related files: [list files]
- User actions that trigger it: [describe]

Suggest a fix that:
- Addresses the root cause
- Maintains existing functionality
- Includes proper error handling
- Matches our patterns
```

### Test Failure Template

```
Fix this failing test:

Test: [test name]
File: [test file path]

Failure message:
[test failure output]

Test code:
[test code snippet]

Related code:
[code being tested]

Suggest a fix that:
- Makes the test pass
- Maintains test intent
- Doesn't hide real issues
- Follows our testing patterns
```

### API Integration Bug Template

```
Fix this API integration issue:

Issue: [describe issue]
API endpoint: [endpoint]
Expected response: [expected]
Actual response: [actual]

Current code:
[API call code]

Error details:
[error message/stack trace]

Context:
- API contract: [reference]
- Similar working calls: [examples]

Suggest a fix that:
- Matches the API contract
- Handles errors properly
- Maintains type safety
- Follows our API client patterns
```

---

## Documentation Templates

### README Section Template

```
Write a README section about [topic] that:
- Clearly explains [topic]
- Includes setup/usage instructions
- Provides code examples
- Lists requirements/dependencies
- Matches the style of our existing README.md
- Is clear and concise
- Includes relevant links
```

### Code Documentation Template

```
Add comprehensive documentation to [function/component] that:
- Explains what it does
- Documents all parameters with types
- Documents return values
- Includes usage examples
- Notes any edge cases or gotchas
- Follows JSDoc format
- Matches our existing documentation style
```

### User Story Documentation Template

```
Create documentation for [User Story] implementation that includes:
- User story description and acceptance criteria
- Implementation summary
- Files modified
- Testing status
- Commits made
- Next steps
- Follows the format in US4_IMPLEMENTATION_COMPLETE.md
```

---

## Architecture & Design Templates

### Architecture Decision Template

```
Help design the architecture for [feature/module] that:
- Fits our feature-based architecture in src/features/
- Uses Zustand for state management
- Follows React 18+ best practices
- Is maintainable and scalable
- Supports [specific requirements]
- Matches patterns in [similar features]
- Includes proper TypeScript types
```

### Pattern Design Template

```
Design a pattern for [specific need] that:
- Solves [specific problem]
- Is reusable across the codebase
- Follows our existing patterns
- Is type-safe with TypeScript
- Is well-documented
- Includes examples
- Matches our architecture
```

---

## Best Practices

### General Prompting Tips

1. **Provide Context**: Always include relevant codebase context
2. **Be Specific**: Clearly state requirements and constraints
3. **Reference Examples**: Point to similar existing code
4. **Iterate**: Start simple, then refine based on results
5. **Ask for Explanations**: Understand why AI made certain choices

### Tool-Specific Tips

**Cursor**:
- Reference files in your codebase
- Use chat for complex multi-file tasks
- Leverage codebase context

**GitHub Copilot**:
- Write descriptive comments
- Be consistent with patterns
- Let it learn from your code

**Claude**:
- Use for complex reasoning
- Ask for best practices
- Request code reviews

**ChatGPT**:
- Use for quick lookups
- Ask for API references
- Get explanations

### Common Patterns

**Component Pattern**:
```
- TypeScript with proper types
- Error handling with handleApiError
- Loading and error states
- Accessibility (ARIA, keyboard)
- Follows feature-based architecture
```

**Hook Pattern**:
```
- Manages specific state/functionality
- Handles loading, error states
- Uses API client patterns
- Type-safe with TypeScript
- Testable and documented
```

**Test Pattern**:
```
- Comprehensive coverage
- Accessibility tests
- Proper mocking
- Edge cases
- Follows existing test structure
```

---

## Example Prompts That Worked Well

### Example 1: Component Generation

**Prompt Used**:
```
Create a React component called CallDetail in src/features/calls/components/ that:
- Displays call information with tabs (Summary, Transcript, Overrides)
- Uses TypeScript with Call type from src/types/call.ts
- Implements role-based rendering (QC can edit, CSA read-only)
- Includes comprehensive accessibility (ARIA labels, keyboard navigation)
- Uses shadcn/ui components
- Follows the pattern in our existing components
- Includes loading and error states
- Integrates with useCallDetail hook
```

**Result**: Generated 3,500+ line component with full functionality

### Example 2: Test Generation

**Prompt Used**:
```
Write comprehensive accessibility tests for CallDetail component that verify:
- ARIA labels and roles are correct
- Keyboard navigation works (Tab, Arrow keys, Enter, Space)
- Focus management is correct
- No keyboard traps
- Follows the test structure in src/features/calls/components/__tests__/CallDetail.tabs-keyboard.test.tsx
- Uses @testing-library/react and @testing-library/jest-dom
```

**Result**: Generated comprehensive accessibility test suite

### Example 3: Utility Function

**Prompt Used**:
```
Create a PII redaction utility in src/lib/pii-redaction.ts that:
- Detects and redacts: email, phone, SSN, credit card, IP address, URLs
- Handles nested objects and arrays recursively
- Is type-safe with TypeScript generics
- Returns redacted version with [REDACTED] placeholder
- Includes comprehensive JSDoc
- Is easily testable
```

**Result**: Generated robust utility with comprehensive regex patterns

---

## Tips for Using These Templates

1. **Customize**: Adapt templates to your specific needs
2. **Iterate**: Refine prompts based on results
3. **Combine**: Use multiple templates for complex tasks
4. **Learn**: Understand why certain prompts work better
5. **Document**: Keep track of what works for your team

---

**Version**: 1.0
**Last Updated**: $(date)
**Project**: AQUA MVP Hackathon







