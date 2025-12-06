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

  test("should show Users and Roles in sidebar for Tenant Admin", async ({
    page,
  }) => {
    // Select Tenant Admin role
    await page.click("text=Tenant Admin");

    // Wait for navigation
    await page.waitForURL("**/agents");

    // Check sidebar for Users and Roles links
    await expect(page.locator('nav a[href="/users"]')).toBeVisible();
    await expect(page.locator('nav a[href="/roles"]')).toBeVisible();

    // Navigate to Users page
    await page.click('nav a[href="/users"]');
    await page.waitForURL("**/users");

    // Verify Users page is accessible
    await expect(page.locator("h1:has-text('Users')")).toBeVisible();
    await expect(
      page.locator(
        "text=View users with roles: QC, CSA, Supervisor, Viewer, Tenant Admin (read-only)"
      )
    ).toBeVisible();

    // Navigate to Roles page
    await page.click('nav a[href="/roles"]');
    await page.waitForURL("**/roles");

    // Verify Roles page is accessible
    await expect(page.locator("h1:has-text('Roles')")).toBeVisible();
    await expect(
      page.locator(
        "text=View available roles: QC, CSA, Supervisor, Viewer, Tenant Admin (read-only)"
      ).first()
    ).toBeVisible();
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

  test("should show filtered users list for Tenant Admin", async ({ page }) => {
    // Select Tenant Admin role
    await page.click("text=Tenant Admin");

    // Wait for navigation
    await page.waitForURL("**/agents");

    // Navigate to Users page
    await page.click('nav a[href="/users"]');
    await page.waitForURL("**/users");

    // Wait for users table to load
    await page.waitForSelector("table", { timeout: 5000 });

    // Verify table headers
    await expect(page.locator("th:has-text('ID')").first()).toBeVisible();
    await expect(page.locator("th:has-text('Name')").first()).toBeVisible();
    await expect(page.locator("th:has-text('Last Name')").first()).toBeVisible();
    await expect(page.locator("th:has-text('Role')").first()).toBeVisible();

    // Verify no edit/create/delete buttons are present (read-only)
    await expect(page.locator('button:has-text("Edit")')).not.toBeVisible();
    await expect(page.locator('button:has-text("Create")')).not.toBeVisible();
    await expect(page.locator('button:has-text("Delete")')).not.toBeVisible();
  });

  test("should show filtered roles list for Tenant Admin", async ({ page }) => {
    // Select Tenant Admin role
    await page.click("text=Tenant Admin");

    // Wait for navigation
    await page.waitForURL("**/agents");

    // Navigate to Roles page
    await page.click('nav a[href="/roles"]');
    await page.waitForURL("**/roles");

    // Wait for roles table to load
    await page.waitForSelector("table", { timeout: 5000 });

    // Verify table headers
    await expect(page.locator("th:has-text('ID')").first()).toBeVisible();
    await expect(page.locator("th:has-text('Name')").first()).toBeVisible();
    await expect(page.locator("th:has-text('Permissions')").first()).toBeVisible();

    // Verify no edit/create/delete buttons are present (read-only)
    await expect(page.locator('button:has-text("Edit")')).not.toBeVisible();
    await expect(page.locator('button:has-text("Create")')).not.toBeVisible();
    await expect(page.locator('button:has-text("Delete")')).not.toBeVisible();
  });
});
