import { test, expect } from "@playwright/test";

/**
 * E2E Tests for Admin Access Control (FR7)
 * Tests that Users and Roles pages are only accessible to Tenant Admin and Platform Admin
 */

test.describe("Admin Access Control (FR7)", () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the app
    await page.goto("/");
  });

  test("should hide Users and Roles from sidebar for QC role", async ({
    page,
  }) => {
    // Select QC role
    await page.click("text=Quality Control");

    // Wait for navigation
    await page.waitForURL("**/calls");

    // Check sidebar - Users and Roles should NOT be visible
    await expect(page.locator('nav a[href="/users"]')).not.toBeVisible();
    await expect(page.locator('nav a[href="/roles"]')).not.toBeVisible();
  });

  test("should redirect QC user when accessing Users page directly", async ({
    page,
  }) => {
    // Select QC role
    await page.click("text=Quality Control");

    // Wait for navigation
    await page.waitForURL("**/calls");

    // Try to access Users page directly
    await page.goto("/users");

    // Should redirect to role picker
    await page.waitForURL("/");
    await expect(page.locator("text=Select your profile").first()).toBeVisible();
  });

  test("should redirect QC user when accessing Roles page directly", async ({
    page,
  }) => {
    // Select QC role
    await page.click("text=Quality Control");

    // Wait for navigation
    await page.waitForURL("**/calls");

    // Try to access Roles page directly
    await page.goto("/roles");

    // Should redirect to role picker
    await page.waitForURL("/");
    await expect(page.locator("text=Select your profile").first()).toBeVisible();
  });

});
