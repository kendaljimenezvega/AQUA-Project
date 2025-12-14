# General-Purpose AI Prompt Templates

This document contains reusable prompt templates for AI-assisted development that can be adapted to any project, framework, or technology stack. These templates use placeholders that you can customize for your specific needs.

## How to Use These Templates

1. **Copy a template** that matches your task
2. **Replace placeholders** in square brackets `[Placeholder]` with your specific details
3. **Add context** about your project, framework, and existing patterns
4. **Customize** based on your requirements
5. **Iterate** and refine based on results

### Placeholder Guide

- `[ComponentName]` - Name of your component/class/function
- `[Framework]` - Your framework (React, Vue, Angular, etc.)
- `[FeaturePath]` - Path to your feature/module
- `[StateManagement]` - Your state management solution (Zustand, Redux, Pinia, etc.)
- `[TestingLibrary]` - Your testing framework (Vitest, Jest, Mocha, etc.)
- `[StylingSolution]` - Your styling approach (Tailwind, CSS Modules, Styled Components, etc.)
- `[ProjectName]` - Your project name
- `[APIEndpoint]` - Your API endpoint URL or path
- `[TypeName]` - TypeScript/type definition name

---

## 1. Component/Feature Development

### Basic Component Template

```
Create a [Framework] component called [ComponentName] in [FeaturePath] that:
- Uses [TypeScript/JavaScript] with proper types from [typesPath]
- Implements [specific functionality description]
- Includes proper error handling using [errorHandlerPattern]
- Is accessible with [ARIA labels/keyboard navigation/screen reader support]
- Follows the pattern used in [similarComponentFile]
- Includes loading and error states
- Uses [StateManagement] for state management if needed
- Styled with [StylingSolution]
```

**Adaptation Notes:**
- **React**: Use functional components with hooks
- **Vue**: Use Composition API with `<script setup>`
- **Angular**: Use standalone components or module-based
- **Svelte**: Use `.svelte` component syntax

**Example:**
```
Create a React component called UserProfile in src/features/users/components/ that:
- Uses TypeScript with proper types from src/types/user.ts
- Implements user profile display with edit capability
- Includes proper error handling using handleApiError from src/api/client
- Is accessible with ARIA labels and keyboard navigation
- Follows the pattern used in src/features/users/components/UserCard.tsx
- Includes loading and error states
- Uses Zustand for state management if needed
- Styled with Tailwind CSS
```

### Complex Component with Multiple Sections Template

```
Create a [Framework] component called [ComponentName] with [tabs/modals/accordions/sections]:
- Structure: [describe structure - e.g., "3 tabs: Overview, Details, Settings"]
- Each section should be accessible with [ARIA roles/keyboard navigation]
- Keyboard navigation: [describe keyboard behavior - e.g., "Arrow keys to switch, Enter to activate"]
- [Role-based/Conditional] rendering: [describe conditional logic]
- State management: [describe state needs]
- Follow the pattern in [similarComplexComponent]
- Include proper [TypeScript/type definitions]
- Add loading and error states
- Handle [specific edge cases]
```

### Form Component Template

```
Create a [Framework] form component called [ComponentName] that:
- Uses [formLibrary] with [validationLibrary] validation
- Includes fields: [list all fields with types]
- Validation rules: [describe validation requirements]
- Error handling: Display validation errors clearly with [errorDisplayPattern]
- Submit handler: [describe submit logic and API integration]
- Loading state during submission
- Success/error feedback with [feedbackPattern]
- Follows the pattern in [similarFormComponent]
- Is accessible with proper labels and [ARIA attributes]
- Handles edge cases: [list edge cases]
```

**Adaptation Notes:**
- **React**: react-hook-form + Zod/Yup
- **Vue**: VeeValidate + Zod/Yup
- **Angular**: Reactive Forms + Validators
- **Svelte**: SvelteKit forms + Zod

### List/Table Component Template

```
Create a [Framework] component called [ComponentName] that displays a [list/table/grid] of [dataType]:
- Fetches data from [APIEndpoint] using [apiFunction]
- Displays columns/fields: [list columns/fields]
- Supports sorting by: [list sortable fields]
- Supports filtering by: [list filterable fields]
- Implements pagination with [paginationPattern]
- Includes loading and error states
- Handles empty states
- Is accessible with proper [table semantics/ARIA]
- Follows the pattern in [similarListComponent]
- Uses [StateManagement] for filter/sort state if needed
```

---

## 2. Custom Hooks/Composables/Utilities

### Data Fetching Hook Template

```
Create a custom [Framework] hook called use[HookName] in [FeaturePath]/hooks/ that:
- Fetches data from [APIEndpoint] using [apiFunction]
- Manages loading, error, and data states
- Handles API errors using [errorHandlerPattern]
- [Checks if endpoint is available] (for conditional features)
- Returns: { data, loading, error, refetch, [additionalReturns] }
- Follows the pattern in [similarHook]
- Includes proper [TypeScript/type definitions]
- Is testable and well-documented
- Handles edge cases: [list edge cases]
```

**Adaptation Notes:**
- **React**: Custom hook with `useState`, `useEffect`
- **Vue**: Composable function with `ref`, `computed`
- **Angular**: Service with RxJS observables
- **Svelte**: Store or reactive statement

### State Management Hook Template

```
Create a custom [Framework] hook called use[HookName] that:
- Manages [specific state/functionality description]
- Uses [stateManagementPattern] for state
- Includes side effects with [effectHook] if needed
- Handles edge cases: [list edge cases]
- Returns: { [state values], [action functions] }
- Follows the pattern in [similarHook]
- Includes proper [TypeScript/type definitions]
- Is memoized if needed for performance
- Persists state to [localStorage/sessionStorage] if needed
```

### Form Hook Template

```
Create a custom [Framework] hook called use[FormName]Form that:
- Uses [formLibrary] with [validationLibrary] schema
- Validation schema: [describe validation rules]
- Default values: [describe default values]
- Submit handler: [describe submit logic]
- Error handling: [describe error handling approach]
- Returns: { form methods, handleSubmit, loading, error, [additionalReturns] }
- Follows the pattern in [similarFormHook]
- Includes proper [TypeScript/type definitions]
- Handles [specific edge cases]
```

### Utility Hook Template

```
Create a custom [Framework] hook called use[UtilityName] that:
- Provides [specific utility functionality]
- Accepts parameters: [list parameters with types]
- Returns: [describe return value]
- Handles edge cases: [list edge cases]
- Is memoized for performance if needed
- Includes proper [TypeScript/type definitions]
- Follows the pattern in [similarUtilityHook]
- Is well-documented with [JSDoc/TSDoc]
```

---

## 3. API Integration

### API Client Setup Template

```
Create an API client in [apiPath] that:
- Uses [httpLibrary] for requests
- Base URL: [baseURL or environment variable]
- Includes authentication: [authMethod - e.g., "Bearer token from localStorage"]
- Request interceptors: [describe interceptors]
- Response interceptors: [describe interceptors]
- Error handling: [describe error handling pattern]
- TypeScript types for requests/responses
- Follows the pattern in [similarApiClient]
- Supports [specific features - e.g., "request cancellation, retries"]
```

**Adaptation Notes:**
- **HTTP Libraries**: Axios, Fetch API, ky, got
- **Auth**: JWT tokens, API keys, OAuth
- **Error Handling**: Centralized error handler, custom error classes

### API Endpoint Function Template

```
Create an API function called [functionName] in [apiPath] that:
- Makes a [GET/POST/PUT/DELETE/PATCH] request to [APIEndpoint]
- Accepts parameters: [list parameters with types]
- Request body/query: [describe request structure]
- Response type: [describe response structure]
- Error handling: [describe error handling]
- Uses the API client from [apiClientPath]
- Includes proper [TypeScript/type definitions]
- Follows the pattern in [similarApiFunction]
- Handles edge cases: [list edge cases]
```

### Data Transformation Template

```
Create a data transformation function that:
- Transforms [inputType] to [outputType]
- Handles edge cases: [list edge cases]
- Validates input data
- Returns properly typed output
- Follows the pattern in [similarTransformationFunction]
- Includes error handling for invalid input
- Is fully typed with [TypeScript/type definitions]
- Is easily testable
- Includes [JSDoc/TSDoc] documentation
```

---

## 4. Testing

### Component Test Template

```
Write comprehensive tests for [ComponentName] in [testPath] that:
- Test component rendering with different props
- Test user interactions ([clicks, form inputs, keyboard events, etc.])
- Test loading and error states
- Test accessibility ([ARIA attributes, keyboard navigation, screen reader])
- Use proper mocking for [API calls, dependencies, context providers]
- Follow the test structure in [similarTestFile]
- Use [TestingLibrary] and [testingUtilities]
- Include edge cases and error scenarios
- Test [specific behaviors - e.g., "form validation, conditional rendering"]
```

**Adaptation Notes:**
- **React**: @testing-library/react, Vitest/Jest
- **Vue**: @vue/test-utils, Vitest
- **Angular**: Angular Testing Utilities, Jasmine/Karma
- **Svelte**: @testing-library/svelte, Vitest

### Hook/Composable Test Template

```
Write comprehensive tests for use[HookName] hook that:
- Test all return values and functions
- Test loading states
- Test error handling
- Test edge cases: [list edge cases]
- Mock [API calls, dependencies] properly
- Test [specific behaviors - e.g., "endpoint availability checking, state persistence"]
- Follow the test structure in [similarHookTest]
- Use [TestingLibrary] and [testingUtilities]
- Test cleanup and side effects
- Test with different input scenarios
```

### Integration Test Template

```
Write integration tests for [feature/flow] that:
- Test the complete user flow: [describe flow step by step]
- Test API integration with proper mocking
- Test state management across components
- Test error scenarios
- Test edge cases
- Follow the test structure in [similarIntegrationTest]
- Use [TestingLibrary] and [testingUtilities]
- Test real user interactions
- Test [specific integration points]
```

### E2E Test Template

```
Write E2E tests for [feature/flow] using [E2EFramework] that:
- Test the complete user journey: [describe journey step by step]
- Test in [browser(s)]
- Test accessibility basics ([keyboard navigation, screen reader])
- Test error scenarios
- Use proper selectors and [data-testid attributes/selectors]
- Follow the test structure in [similarE2ETest]
- Include proper waits and assertions
- Test [specific scenarios - e.g., "different user roles, network conditions"]
```

**Adaptation Notes:**
- **E2E Frameworks**: Playwright, Cypress, Puppeteer, WebdriverIO
- **Selectors**: Prefer data-testid, role-based selectors

### Accessibility Test Template

```
Write accessibility tests for [ComponentName] that verify:
- ARIA labels and roles are present and correct
- Keyboard navigation works ([Tab, Enter, Space, Arrow keys])
- Focus management is correct
- Screen reader announcements work ([aria-live regions])
- No keyboard traps
- Logical tab order
- Color contrast meets [WCAG level]
- Follow the test structure in [similarAccessibilityTest]
- Use [accessibilityTestingTools]
- Test with different user roles if applicable
```

---

## 5. Utility Functions

### Pure Function Template

```
Create a pure function called [functionName] in [utilityPath] that:
- Takes parameters: [list parameters with types]
- Returns: [return type]
- Handles edge cases: [list edge cases]
- Is fully typed with [TypeScript/type definitions]
- Has no side effects
- Follows the pattern in [similarUtilityFunction]
- Includes [JSDoc/TSDoc] comments
- Is easily testable
- Validates input parameters
```

### Data Processing Function Template

```
Create a data processing function that:
- Processes [inputType] to produce [outputType]
- Handles edge cases: [list edge cases]
- Validates input data
- Returns properly typed output
- Follows the pattern in [similarProcessingFunction]
- Includes error handling for invalid input
- Is fully typed with [TypeScript/type definitions]
- Is optimized for [performance/memory] if needed
- Includes [JSDoc/TSDoc] documentation
```

### Validation Function Template

```
Create a validation function called [functionName] that:
- Validates [dataType] against [validationRules]
- Returns: [validationResultType - e.g., "boolean or validation error object"]
- Handles edge cases: [list edge cases]
- Is fully typed with [TypeScript/type definitions]
- Provides clear error messages
- Follows the pattern in [similarValidationFunction]
- Is easily testable
- Includes [JSDoc/TSDoc] documentation
```

---

## 6. Code Quality & Refactoring

### Component Refactoring Template

```
Refactor [ComponentName] to:
- Extract [specific part] into a separate component/hook
- Improve [specific aspect: performance, maintainability, readability, testability]
- Maintain all existing functionality
- Update all related files and imports
- Ensure all tests still pass
- Follow [project architecture pattern]
- Match existing code patterns
- Improve [TypeScript/type safety]
- Add [documentation/comments] where needed
```

### Code Organization Template

```
Refactor [file/component] to improve organization:
- Extract reusable logic into [custom hooks/composables/services]
- Extract UI components into separate files
- Improve file structure following [project architecture]
- Maintain all functionality and tests
- Update all imports
- Ensure type safety throughout
- Follow [naming conventions]
- Group related functionality together
```

### Performance Optimization Template

```
Optimize [ComponentName/FunctionName] for performance:
- Add proper memoization ([useMemo, useCallback, memo] or equivalent)
- Implement lazy loading if applicable
- Optimize re-renders
- Reduce bundle size if applicable
- Maintain all functionality and tests
- Follow [framework] best practices
- Measure performance improvements
- Document performance considerations
```

### Type Safety Improvement Template

```
Improve type safety in [file/component/function]:
- Add proper [TypeScript/type definitions] for all parameters and return values
- Replace [any/unknown] types with specific types
- Add type guards where needed
- Ensure type compatibility across related functions
- Update related type definitions
- Maintain all functionality and tests
- Follow [project type conventions]
```

---

## 7. Bug Fixing

### TypeScript/Type Error Template

```
Fix this [TypeScript/type] error: [error message]

Current code:
[code snippet]

Error details:
[error details - line numbers, type mismatches, etc.]

Context:
- File: [file path]
- Related types: [type definitions]
- Similar working code: [similar code that works]

Suggest a fix that:
- Maintains type safety
- Matches [project] patterns
- Doesn't break existing functionality
- Includes proper error handling if needed
```

### Runtime Bug Template

```
Debug this runtime bug:

Issue: [describe the bug in detail]
Expected behavior: [what should happen]
Actual behavior: [what actually happens]
Error message: [if any - include full stack trace]

Current code:
[relevant code snippet]

Context:
- Component/function: [name]
- Related files: [list files]
- User actions that trigger it: [describe steps to reproduce]
- Environment: [browser, OS, etc. if relevant]

Suggest a fix that:
- Addresses the root cause
- Maintains existing functionality
- Includes proper error handling
- Matches [project] patterns
- Prevents similar issues
```

### Test Failure Template

```
Fix this failing test:

Test: [test name]
File: [test file path]

Failure message:
[test failure output - include full error]

Test code:
[test code snippet]

Related code:
[code being tested]

Suggest a fix that:
- Makes the test pass
- Maintains test intent
- Doesn't hide real issues
- Follows [project] testing patterns
- Improves test reliability if applicable
```

### API Integration Bug Template

```
Fix this API integration issue:

Issue: [describe issue in detail]
API endpoint: [endpoint]
Expected response: [expected structure]
Actual response: [actual structure or error]

Current code:
[API call code]

Error details:
[error message/stack trace]

Context:
- API contract: [reference to API documentation]
- Similar working calls: [examples]
- Environment: [development/production, etc.]

Suggest a fix that:
- Matches the API contract
- Handles errors properly
- Maintains type safety
- Follows [project] API client patterns
- Includes proper error messages
```

---

## 8. Documentation

### README Section Template

```
Write a README section about [topic] that:
- Clearly explains [topic]
- Includes setup/usage instructions
- Provides code examples
- Lists requirements/dependencies
- Matches the style of [existing README or style guide]
- Is clear and concise
- Includes relevant links
- Covers [specific aspects - e.g., "configuration, troubleshooting"]
```

### Code Documentation Template

```
Add comprehensive documentation to [function/component/class] that:
- Explains what it does
- Documents all parameters with types
- Documents return values
- Includes usage examples
- Notes any edge cases or gotchas
- Follows [JSDoc/TSDoc/other] format
- Matches [project] documentation style
- Includes examples of common use cases
```

### API Documentation Template

```
Create API documentation for [endpoint/function] that includes:
- Endpoint/function description
- Request parameters/arguments with types
- Response structure with types
- Error responses
- Usage examples
- Authentication requirements if applicable
- Rate limits if applicable
- Follows [project] API documentation format
```

### Architecture Decision Template

```
Document the architecture decision for [feature/module] that includes:
- Problem statement
- Decision made
- Rationale
- Alternatives considered
- Consequences
- Examples of implementation
- Follows [project] ADR format if applicable
```

---

## 9. Architecture & Design

### Feature Architecture Template

```
Help design the architecture for [feature/module] that:
- Fits [project] architecture pattern ([feature-based/modular/layered/etc.])
- Uses [StateManagement] for state management
- Follows [Framework] best practices
- Is maintainable and scalable
- Supports [specific requirements]
- Matches patterns in [similar features]
- Includes proper [TypeScript/type definitions]
- Considers [specific constraints - e.g., "performance, accessibility"]
```

### Pattern Design Template

```
Design a pattern for [specific need] that:
- Solves [specific problem]
- Is reusable across the codebase
- Follows [project] existing patterns
- Is type-safe with [TypeScript/type definitions]
- Is well-documented
- Includes examples
- Matches [project] architecture
- Considers [specific requirements]
```

### Code Review Template

```
Review this code for:
- Code quality and maintainability
- Type safety
- Performance considerations
- Security concerns
- Accessibility
- Test coverage
- Documentation
- Alignment with [project] patterns and conventions

Code:
[code snippet or file path]

Suggest improvements that:
- Maintain functionality
- Follow [project] best practices
- Improve code quality
- Address any issues found
```

---

## 10. Best Practices for Effective Prompting

### General Prompting Tips

1. **Provide Context**: Always include relevant codebase context, framework, and project patterns
2. **Be Specific**: Clearly state requirements, constraints, and expected behavior
3. **Reference Examples**: Point to similar existing code, patterns, or files
4. **Iterate**: Start simple, then refine based on results
5. **Ask for Explanations**: Understand why AI made certain choices
6. **Specify Constraints**: Mention what you don't want, not just what you want
7. **Include Edge Cases**: Mention important edge cases upfront
8. **Request Documentation**: Ask for inline documentation and comments

### Framework-Specific Tips

**React:**
- Mention hooks, component patterns, and state management approach
- Reference existing components for consistency
- Specify if using class or functional components

**Vue:**
- Specify Composition API vs Options API
- Mention if using `<script setup>`
- Reference existing composables

**Angular:**
- Specify standalone vs module-based components
- Mention RxJS patterns if applicable
- Reference existing services/components

**Svelte:**
- Mention stores vs local state
- Reference existing component patterns

### Common Patterns to Include

**Component Pattern:**
```
- [TypeScript/JavaScript] with proper types
- Error handling with [errorHandlerPattern]
- Loading and error states
- Accessibility ([ARIA, keyboard navigation])
- Follows [project] architecture
- Uses [StateManagement] if needed
```

**Hook/Composable Pattern:**
```
- Manages specific state/functionality
- Handles loading, error states
- Uses [API client patterns]
- Type-safe with [TypeScript/type definitions]
- Testable and documented
```

**Test Pattern:**
```
- Comprehensive coverage
- Accessibility tests
- Proper mocking
- Edge cases
- Follows [project] test structure
```

---

## 11. Example Prompts (Real-World Scenarios)

### Example 1: Creating a Feature from Scratch

```
Create a complete [feature name] feature that includes:

1. Component: [ComponentName] in [FeaturePath]/components/
   - Displays [data/functionality]
   - Includes [specific features]
   - Uses [StateManagement] for state
   - Styled with [StylingSolution]

2. Hook: use[FeatureName] in [FeaturePath]/hooks/
   - Fetches data from [APIEndpoint]
   - Manages loading/error states
   - Returns: { data, loading, error, refetch }

3. API Function: [apiFunctionName] in [apiPath]
   - Makes [GET/POST/etc.] request to [APIEndpoint]
   - Properly typed request/response

4. Types: [TypeName] in [typesPath]
   - Defines all necessary types

5. Tests: Comprehensive tests for component and hook
   - Use [TestingLibrary]
   - Test all states and interactions

Follow [project] architecture and patterns. Reference [similarFeature] for consistency.
```

### Example 2: Adding Functionality to Existing Component

```
Extend [ComponentName] to add [new functionality]:

Current component: [file path]
New requirements:
- [requirement 1]
- [requirement 2]
- [requirement 3]

Constraints:
- Maintain existing functionality
- Follow existing patterns
- Update tests accordingly
- Maintain accessibility

Reference similar implementations in [similarComponent] for consistency.
```

### Example 3: Migrating to New Pattern

```
Migrate [ComponentName/Feature] from [oldPattern] to [newPattern]:

Current implementation: [file path]
Target pattern: [new pattern description]
Reference implementation: [example of new pattern]

Requirements:
- Maintain all functionality
- Update all related files
- Ensure tests pass
- Update documentation
- Follow [project] migration guidelines
```

---

## 12. Quick Reference: Template Selection Guide

**Need to create a new component?**
→ Use: Component/Feature Development templates

**Need to fetch data from API?**
→ Use: API Integration → API Endpoint Function Template
→ Use: Custom Hooks → Data Fetching Hook Template

**Need to write tests?**
→ Use: Testing templates (Component, Hook, Integration, E2E, Accessibility)

**Found a bug?**
→ Use: Bug Fixing templates (TypeScript Error, Runtime Bug, Test Failure, API Integration)

**Need to improve code quality?**
→ Use: Code Quality & Refactoring templates

**Need documentation?**
→ Use: Documentation templates

**Designing architecture?**
→ Use: Architecture & Design templates

**Need a utility function?**
→ Use: Utility Functions templates

---

## Version History

- **v1.0** - Initial general-purpose templates
- Created: [Current Date]
- Purpose: Reusable AI prompt templates for any project

---

## Contributing

When adapting these templates:
1. Replace all placeholders with your specific values
2. Add project-specific context
3. Reference your existing codebase patterns
4. Iterate and refine based on results
5. Document what works well for your team

---

**Note**: These templates are designed to be framework-agnostic and project-agnostic. Always customize them with your specific project context, patterns, and requirements for best results.







