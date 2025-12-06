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

    // Wait for navigation and network to be idle
    await page.waitForURL("**/agents");
    await page.waitForLoadState("networkidle");

    // Check sidebar for Users and Roles links
    await expect(page.locator('nav a[href="/users"]')).toBeVisible();
    await expect(page.locator('nav a[href="/roles"]')).toBeVisible();

    // Navigate to Users page
    await page.click('nav a[href="/users"]');
    await page.waitForURL("**/users");
    
    // Wait for the page container to appear (lazy-loaded component)
    await page.waitForSelector('[data-testid="users-page"]', { timeout: 15000 });
    
    // Wait for loading spinner to disappear
    await page.waitForFunction(
      () => !document.querySelector('[aria-label="Loading"]'),
      { timeout: 15000 }
    );
    
    // Wait for network to be idle
    await page.waitForLoadState("networkidle");

    // Verify Users page is accessible
    await expect(page.locator("h1:has-text('Users')")).toBeVisible({ timeout: 10000 });
    await expect(
      page.locator(
        "text=View users with roles: QC, CSA, Supervisor, Viewer, Tenant Admin (read-only)"
      )
    ).toBeVisible({ timeout: 10000 });

    // Navigate to Roles page
    await page.click('nav a[href="/roles"]');
    await page.waitForURL("**/roles");
    
    // Wait for the page container to appear (lazy-loaded component)
    await page.waitForSelector('[data-testid="roles-page"]', { timeout: 15000 });
    
    // Wait for loading spinner to disappear
    await page.waitForFunction(
      () => !document.querySelector('[aria-label="Loading"]'),
      { timeout: 15000 }
    );
    
    // Wait for network to be idle
    await page.waitForLoadState("networkidle");

    // Verify Roles page is accessible
    await expect(page.locator("h1:has-text('Roles')")).toBeVisible({ timeout: 10000 });
    await expect(
      page.locator(
        "text=View available roles: QC, CSA, Supervisor, Viewer, Tenant Admin (read-only)"
      ).first()
    ).toBeVisible({ timeout: 10000 });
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

    // Wait for navigation and network to be idle
    await page.waitForURL("**/agents");
    await page.waitForLoadState("networkidle");

    // Navigate to Users page
    await page.click('nav a[href="/users"]');
    await page.waitForURL("**/users");
    
    // Wait for the page container to appear (lazy-loaded component)
    await page.waitForSelector('[data-testid="users-page"]', { timeout: 15000 });
    
    // Wait for loading spinner to disappear
    await page.waitForFunction(
      () => !document.querySelector('[aria-label="Loading"]'),
      { timeout: 15000 }
    );
    
    // Wait for network to be idle
    await page.waitForLoadState("networkidle");

    // Wait for page header
    await page.waitForSelector("h1:has-text('Users')", { timeout: 10000 });

    // Wait for users table to load (either table or empty state)
    await page.waitForSelector('[data-testid="users-table"], [data-testid="empty-state"]', { timeout: 10000 });

    // If table exists, verify table headers
    const table = page.locator('[data-testid="users-table"]');
    let tableExists = false;
    try {
      tableExists = await table.isVisible({ timeout: 5000 });
    } catch {
      tableExists = false;
    }
    if (tableExists) {
      // Verify table headers
      await expect(page.locator("th:has-text('ID')").first()).toBeVisible({ timeout: 5000 });
      await expect(page.locator("th:has-text('Name')").first()).toBeVisible({ timeout: 5000 });
      await expect(page.locator("th:has-text('Last Name')").first()).toBeVisible({ timeout: 5000 });
      await expect(page.locator("th:has-text('Role')").first()).toBeVisible({ timeout: 5000 });
    }

    // Verify no edit/create/delete buttons are present (read-only)
    await expect(page.locator('button:has-text("Edit")')).not.toBeVisible();
    await expect(page.locator('button:has-text("Create")')).not.toBeVisible();
    await expect(page.locator('button:has-text("Delete")')).not.toBeVisible();
  });

  test("should show filtered roles list for Tenant Admin", async ({ page }) => {
    // Select Tenant Admin role
    await page.click("text=Tenant Admin");

    // Wait for navigation and network to be idle
    await page.waitForURL("**/agents");
    await page.waitForLoadState("networkidle");

    // Navigate to Roles page
    await page.click('nav a[href="/roles"]');
    await page.waitForURL("**/roles");
    
    // Wait for the page container to appear (lazy-loaded component)
    await page.waitForSelector('[data-testid="roles-page"]', { timeout: 15000 });
    
    // Wait for loading spinner to disappear
    await page.waitForFunction(
      () => !document.querySelector('[aria-label="Loading"]'),
      { timeout: 15000 }
    );
    
    // Wait for network to be idle
    await page.waitForLoadState("networkidle");

    // Wait for page header
    await page.waitForSelector("h1:has-text('Roles')", { timeout: 10000 });

    // Wait for roles table to load (either table or empty state)
    await page.waitForSelector('[data-testid="roles-table"], [data-testid="empty-state"]', { timeout: 10000 });

    // If table exists, verify table headers
    const table = page.locator('[data-testid="roles-table"]');
    let tableExists = false;
    try {
      tableExists = await table.isVisible({ timeout: 5000 });
    } catch {
      tableExists = false;
    }
    if (tableExists) {
      // Verify table headers
      await expect(page.locator("th:has-text('ID')").first()).toBeVisible({ timeout: 5000 });
      await expect(page.locator("th:has-text('Name')").first()).toBeVisible({ timeout: 5000 });
      await expect(page.locator("th:has-text('Permissions')").first()).toBeVisible({ timeout: 5000 });
    }

    // Verify no edit/create/delete buttons are present (read-only)
    await expect(page.locator('button:has-text("Edit")')).not.toBeVisible();
    await expect(page.locator('button:has-text("Create")')).not.toBeVisible();
    await expect(page.locator('button:has-text("Delete")')).not.toBeVisible();
  });
});
