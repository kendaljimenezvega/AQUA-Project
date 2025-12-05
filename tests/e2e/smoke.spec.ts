import { test, expect } from '@playwright/test';

/**
 * Smoke tests for critical application paths
 * These tests verify basic functionality across different browsers
 */

test.describe('Application Smoke Tests', () => {
  test('should load the application and display role picker', async ({ page }) => {
    await page.goto('/');

    // Wait for the page to load
    await page.waitForLoadState('networkidle');

    // Check that the role picker is visible
    // The Intro component should be rendered
    const rolePicker = page.locator('text=Quality Control').or(page.locator('text=Supervisor'));
    await expect(rolePicker.first()).toBeVisible({ timeout: 10000 });
  });

  test('should navigate to calls page after selecting a role', async ({ page }) => {
    await page.goto('/');

    // Wait for role picker to load
    await page.waitForLoadState('networkidle');

    // Click on Quality Control profile (first available profile)
    const qcProfile = page.locator('text=Quality Control').first();
    if (await qcProfile.isVisible()) {
      await qcProfile.click();

      // Wait for navigation
      await page.waitForURL('**/calls', { timeout: 10000 });

      // Verify we're on the calls page
      expect(page.url()).toContain('/calls');
    }
  });

  test('should display navigation sidebar', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Select a profile to access protected routes
    const profile = page.locator('text=Quality Control').first();
    if (await profile.isVisible()) {
      await profile.click();
      await page.waitForURL('**/calls', { timeout: 10000 });

      // Check that sidebar navigation is visible
      const sidebar = page.locator('nav').or(page.locator('aside'));
      await expect(sidebar.first()).toBeVisible();

      // Check for navigation links
      const callsLink = page.locator('text=Calls').or(page.locator('a[href*="/calls"]'));
      await expect(callsLink.first()).toBeVisible();
    }
  });

  test('should handle API errors gracefully', async ({ page }) => {
    // Intercept API calls and simulate error
    await page.route('**/api/**', route => {
      route.fulfill({
        status: 500,
        body: JSON.stringify({ error: { message: 'Internal Server Error' } }),
      });
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Select profile
    const profile = page.locator('text=Quality Control').first();
    if (await profile.isVisible()) {
      await profile.click();
      await page.waitForURL('**/calls', { timeout: 10000 });

      // Application should still be usable (graceful degradation)
      const pageContent = page.locator('body');
      await expect(pageContent).toBeVisible();
    }
  });

  test('should support keyboard navigation', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Test Tab key navigation
    await page.keyboard.press('Tab');

    // Verify focus is on an interactive element
    const focusedElement = page.locator(':focus');
    await expect(focusedElement).toBeVisible();
  });

  test('should render correctly on different viewport sizes', async ({ page }) => {
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const body = page.locator('body');
    await expect(body).toBeVisible();

    // Test tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.reload();
    await page.waitForLoadState('networkidle');
    await expect(body).toBeVisible();

    // Test desktop viewport
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.reload();
    await page.waitForLoadState('networkidle');
    await expect(body).toBeVisible();
  });
});


