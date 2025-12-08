# Browser Testing Guide

This document provides comprehensive guidance for testing the AQUA MVP application across different browsers to ensure compatibility and functionality.

## Supported Browsers

The application is tested and supported on the following browsers:

| Browser | Minimum Version | Tested Versions |
|---------|----------------|-----------------|
| Chrome | 80+ | Latest 2 versions |
| Firefox | 74+ | Latest 2 versions |
| Safari | 13.1+ | Latest 2 versions |
| Edge | 80+ | Latest 2 versions |
| Opera | 67+ | Latest version |

## Automated Testing

### Playwright E2E Tests

The project uses Playwright for automated cross-browser end-to-end testing.

#### Running E2E Tests Locally

```bash
# Install Playwright browsers (first time only)
npx playwright install --with-deps

# Run all E2E tests
npm run test:e2e

# Run tests in UI mode (interactive)
npm run test:e2e:ui

# Run tests in headed mode (visible browser)
npm run test:e2e:headed

# Run tests for a specific browser
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
npx playwright test --project="Microsoft Edge"
```

#### E2E Test Structure

Tests are located in `tests/e2e/`:
- `smoke.spec.ts` - Basic smoke tests for critical paths

#### CI/CD Integration

E2E tests run automatically in CI/CD pipeline on:
- Push to `main`, `master`, `develop` branches
- Pull requests targeting `main`, `master`, `develop`
- Feature branches (optional, continue on error)

Tests run on multiple browsers in parallel and results are uploaded as artifacts.

## Manual Testing Checklist

Use this checklist when performing manual browser testing:

### Application Load & Initialization

- [ ] Application loads without errors
- [ ] Role picker displays correctly
- [ ] No console errors in browser DevTools
- [ ] Browser compatibility warning appears (if using unsupported browser)
- [ ] Application works with JavaScript enabled
- [ ] Application degrades gracefully with JavaScript disabled (if applicable)

### Navigation & Routing

- [ ] All navigation links work correctly
- [ ] Browser back/forward buttons work
- [ ] URL updates correctly on navigation
- [ ] Page refresh maintains state where applicable
- [ ] Deep linking works (direct URL access)

### Core Functionality

- [ ] Role selection works
- [ ] Calls list loads and displays data
- [ ] Filters work correctly (Company, Project, Agent, Date, Flag)
- [ ] Sorting works on all sortable columns
- [ ] Pagination works correctly
- [ ] Call detail page loads
- [ ] Audio playback works (if applicable)
- [ ] File upload works (if applicable)
- [ ] Forms submit correctly
- [ ] Error messages display appropriately

### Responsive Design

- [ ] Mobile viewport (375x667) - layout adapts correctly
- [ ] Tablet viewport (768x1024) - layout adapts correctly
- [ ] Desktop viewport (1920x1080) - layout displays correctly
- [ ] Sidebar navigation works on all screen sizes
- [ ] Tables are scrollable on mobile
- [ ] Touch interactions work on mobile devices

### Browser-Specific Testing

#### Chrome

- [ ] All features work correctly
- [ ] Performance is acceptable
- [ ] No console warnings/errors
- [ ] DevTools work correctly

#### Firefox

- [ ] All features work correctly
- [ ] CSS rendering is correct
- [ ] No console warnings/errors
- [ ] Developer tools work correctly

#### Safari

- [ ] All features work correctly
- [ ] CSS rendering is correct (especially flexbox/grid)
- [ ] No console warnings/errors
- [ ] Date pickers work correctly
- [ ] File uploads work correctly

#### Edge

- [ ] All features work correctly
- [ ] Performance is acceptable
- [ ] No console warnings/errors
- [ ] DevTools work correctly

### Storage & State Management

- [ ] localStorage works (filters, preferences)
- [ ] sessionStorage works (scroll position, temporary state)
- [ ] Storage quota exceeded errors are handled gracefully
- [ ] Private/Incognito mode works (with limitations)
- [ ] State persists across page refreshes where expected

### Network & API

- [ ] API calls succeed
- [ ] Network errors are handled gracefully
- [ ] Timeout errors display appropriate messages
- [ ] Retry functionality works
- [ ] Loading states display correctly
- [ ] Error states display correctly

### Accessibility

- [ ] Keyboard navigation works
- [ ] Screen reader compatibility (basic)
- [ ] Focus indicators are visible
- [ ] ARIA labels are present
- [ ] Color contrast meets WCAG standards

### Performance

- [ ] Page load time is acceptable (< 3 seconds)
- [ ] No memory leaks (check over time)
- [ ] Smooth scrolling
- [ ] No janky animations
- [ ] Large data sets render without freezing

## Browser-Specific Issues & Troubleshooting

### Chrome

**Issue**: Console warnings about deprecated APIs
- **Solution**: Update to latest version, warnings are usually non-critical

**Issue**: Extensions interfering with functionality
- **Solution**: Test in incognito mode or disable extensions

### Firefox

**Issue**: CSS differences in rendering
- **Solution**: Check Tailwind CSS compatibility, verify autoprefixer is working

**Issue**: Date picker not working
- **Solution**: Verify date-fns library compatibility

### Safari

**Issue**: localStorage not persisting
- **Solution**: Check Safari privacy settings, ensure cookies/localStorage are enabled

**Issue**: CSS Grid/Flexbox issues
- **Solution**: Verify browser version supports modern CSS features

**Issue**: File upload not working
- **Solution**: Check Safari security settings, verify file input handling

### Edge

**Issue**: Similar to Chrome issues
- **Solution**: Most Chrome solutions apply

## Testing Tools

### Browser DevTools

- **Chrome DevTools**: F12 or Cmd+Option+I (Mac)
- **Firefox Developer Tools**: F12 or Cmd+Option+I (Mac)
- **Safari Web Inspector**: Enable in Preferences > Advanced
- **Edge DevTools**: F12 or Cmd+Option+I (Mac)

### Testing Utilities

- **BrowserStack**: For testing on multiple browser/OS combinations
- **Playwright**: Automated cross-browser testing
- **Lighthouse**: Performance and accessibility testing
- **WebPageTest**: Performance testing

## Reporting Issues

When reporting browser compatibility issues, include:

1. **Browser and Version**: e.g., "Chrome 120.0.6099.109"
2. **Operating System**: e.g., "Windows 11" or "macOS 14.2"
3. **Steps to Reproduce**: Detailed steps
4. **Expected Behavior**: What should happen
5. **Actual Behavior**: What actually happens
6. **Console Errors**: Any errors from browser console
7. **Screenshots**: If applicable
8. **Network Tab**: If API-related issues

## Continuous Improvement

- Regularly update browser testing matrix
- Add new test cases as features are added
- Monitor browser usage analytics
- Update minimum supported versions based on usage data
- Keep Playwright and dependencies up to date

## Resources

- [Playwright Documentation](https://playwright.dev/)
- [Browser Compatibility Tables](https://caniuse.com/)
- [MDN Web Docs](https://developer.mozilla.org/)
- [Web.dev Browser Support](https://web.dev/browser-support/)



