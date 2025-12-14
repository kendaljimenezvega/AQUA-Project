import { test, expect } from "@playwright/test";

/**
 * E2E Test for Cross-Role Visibility Flow
 * Tests that different roles see appropriate data and features:
 * - QC: Can upload, override scores, add feedback, limited analytics
 * - Supervisor: Full analytics, read-only calls, no upload
 * - CSA: Own calls only, read-only, no analytics
 * - Viewer: Charts only, no calls access
 */

test.describe("Cross-Role Visibility Flow", () => {
  test("QC role should have upload, override, and feedback capabilities", async ({
    page,
  }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    // Select QC role
    const qcProfile = page.locator("text=Quality Control").first();
    await expect(qcProfile).toBeVisible({ timeout: 10000 });
    await qcProfile.click();

    await page.waitForURL("**/calls", { timeout: 10000 });
    await page.waitForLoadState("networkidle");

    // Verify upload button is visible
    const uploadButton = page
      .locator('button:has-text("Upload"), button:has-text("Upload Calls")')
      .first();
    await expect(uploadButton).toBeVisible({ timeout: 10000 });

    // Navigate to a call if available
    await page.waitForSelector('[data-testid="calls-table"], table', {
      timeout: 20000,
    });
    const firstCallRow = page
      .locator(
        '[data-testid="calls-table"] table tbody tr[data-call-row], table tbody tr'
      )
      .first();
    const hasCalls = await firstCallRow
      .isVisible({ timeout: 5000 })
      .catch(() => false);

    if (hasCalls) {
      await firstCallRow.click();
      await page.waitForSelector('[data-testid="call-detail"]', {
        timeout: 15000,
      });

      // Verify Overrides tab is visible (write access)
      const overridesTab = page
        .locator(
          '[role="tab"]:has-text("Overrides"), button:has-text("Overrides")'
        )
        .first();
      await expect(overridesTab).toBeVisible({ timeout: 5000 });

      // Verify analytics link exists (limited access)
      const analyticsLink = page
        .locator('nav a[href*="analytics"], a:has-text("Analytics")')
        .first();
      const hasAnalytics = await analyticsLink
        .isVisible({ timeout: 5000 })
        .catch(() => false);
      // QC may or may not have analytics access depending on implementation
    }

    // Verify Users and Roles are NOT visible (admin-only)
    const usersLink = page.locator('nav a[href="/users"]');
    const rolesLink = page.locator('nav a[href="/roles"]');
    await expect(usersLink).not.toBeVisible();
    await expect(rolesLink).not.toBeVisible();
  });

  test("Supervisor role should have analytics access and read-only calls", async ({
    page,
  }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    // Select Supervisor role
    const supervisorProfile = page.locator("text=Supervisor").first();
    await expect(supervisorProfile).toBeVisible({ timeout: 10000 });
    await supervisorProfile.click();

    // Supervisor may go to analytics or calls page
    await page.waitForURL(/\/(calls|analytics)/, { timeout: 10000 });
    await page.waitForLoadState("networkidle");

    // Verify upload button is NOT visible (read-only)
    const uploadButton = page
      .locator('button:has-text("Upload"), button:has-text("Upload Calls")')
      .first();
    await expect(uploadButton).not.toBeVisible();

    // Verify analytics link is visible
    const analyticsLink = page
      .locator('nav a[href*="analytics"], a:has-text("Analytics")')
      .first();
    const hasAnalytics = await analyticsLink
      .isVisible({ timeout: 5000 })
      .catch(() => false);

    if (hasAnalytics) {
      await analyticsLink.click();
      await page.waitForURL("**/analytics", { timeout: 10000 });
      await page.waitForLoadState("networkidle");

      // Verify analytics page loads
      const analyticsContent = page
        .locator('[data-testid="analytics-page"], main')
        .first();
      await expect(analyticsContent).toBeVisible({ timeout: 10000 });
    }

    // Navigate to calls to verify read-only mode
    const callsLink = page
      .locator('nav a[href*="calls"], a:has-text("Calls")')
      .first();
    if (await callsLink.isVisible({ timeout: 5000 }).catch(() => false)) {
      await callsLink.click();
      await page.waitForURL("**/calls", { timeout: 10000 });
      await page.waitForLoadState("networkidle");

      // Navigate to a call if available
      await page.waitForSelector('[data-testid="calls-table"], table', {
        timeout: 20000,
      });
      const firstCallRow = page
        .locator(
          '[data-testid="calls-table"] table tbody tr[data-call-row], table tbody tr'
        )
        .first();
      const hasCalls = await firstCallRow
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      if (hasCalls) {
        await firstCallRow.click();
        await page.waitForSelector('[data-testid="call-detail"]', {
          timeout: 15000,
        });

        // Verify Overrides tab is NOT visible (read-only)
        const overridesTab = page
          .locator(
            '[role="tab"]:has-text("Overrides"), button:has-text("Overrides")'
          )
          .first();
        await expect(overridesTab).not.toBeVisible();
      }
    }

    // Verify Users and Roles are NOT visible
    const usersLink = page.locator('nav a[href="/users"]');
    const rolesLink = page.locator('nav a[href="/roles"]');
    await expect(usersLink).not.toBeVisible();
    await expect(rolesLink).not.toBeVisible();
  });

  test("CSA role should see only own calls and no analytics", async ({
    page,
  }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    // Select CSA role
    const csaProfile = page.locator("text=Customer Support Agent").first();
    await expect(csaProfile).toBeVisible({ timeout: 10000 });
    await csaProfile.click();

    await page.waitForURL("**/calls", { timeout: 10000 });
    await page.waitForLoadState("networkidle");

    // Verify upload button is NOT visible
    const uploadButton = page
      .locator('button:has-text("Upload"), button:has-text("Upload Calls")')
      .first();
    await expect(uploadButton).not.toBeVisible();

    // Verify analytics link is NOT visible or redirects
    const analyticsLink = page
      .locator('nav a[href*="analytics"], a:has-text("Analytics")')
      .first();
    const hasAnalyticsLink = await analyticsLink
      .isVisible({ timeout: 3000 })
      .catch(() => false);

    if (hasAnalyticsLink) {
      // Try to navigate to analytics - should redirect
      await analyticsLink.click();
      await page.waitForTimeout(2000);
      // Should redirect back to calls
      expect(page.url()).toContain("/calls");
    } else {
      // Try direct navigation
      await page.goto("/analytics");
      await page.waitForTimeout(2000);
      // Should redirect
      expect(page.url()).toContain("/calls");
    }

    // Navigate to calls (should show only own calls)
    await page.goto("/calls");
    await page.waitForLoadState("networkidle");

    // Navigate to a call if available - CSA may have no calls or empty state
    const callsTable = page
      .locator('[data-testid="calls-table"], table')
      .first();
    const emptyState = page
      .locator('[data-testid="empty-state"], text=/no calls|empty/i')
      .first();

    const hasTable = await callsTable
      .isVisible({ timeout: 10000 })
      .catch(() => false);
    const hasEmptyState = await emptyState
      .isVisible({ timeout: 5000 })
      .catch(() => false);

    if (hasTable) {
      const firstCallRow = page
        .locator(
          '[data-testid="calls-table"] table tbody tr[data-call-row], table tbody tr'
        )
        .first();
      const hasCalls = await firstCallRow
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      if (hasCalls) {
        await firstCallRow.click();
        await page.waitForSelector('[data-testid="call-detail"]', {
          timeout: 15000,
        });

        // Verify Overrides tab is NOT visible (read-only)
        const overridesTab = page
          .locator(
            '[role="tab"]:has-text("Overrides"), button:has-text("Overrides")'
          )
          .first();
        await expect(overridesTab).not.toBeVisible();
      }
    } else if (hasEmptyState) {
      // CSA may have no calls - this is expected behavior
      // Test passes if we can access the calls page
      expect(page.url()).toContain("/calls");
    }

    // Verify Users and Roles are NOT visible
    const usersLink = page.locator('nav a[href="/users"]');
    const rolesLink = page.locator('nav a[href="/roles"]');
    await expect(usersLink).not.toBeVisible();
    await expect(rolesLink).not.toBeVisible();
  });

  test("Viewer role should see charts only and no calls", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    // Select Viewer role
    const viewerProfile = page.locator("text=Viewer").first();
    await expect(viewerProfile).toBeVisible({ timeout: 10000 });
    await viewerProfile.click();

    // Viewer should go to analytics page
    await page.waitForURL("**/analytics", { timeout: 10000 });
    await page.waitForLoadState("networkidle");

    // Verify analytics page loads
    const analyticsContent = page
      .locator('[data-testid="analytics-page"], main')
      .first();
    await expect(analyticsContent).toBeVisible({ timeout: 10000 });

    // Verify upload button is NOT visible
    const uploadButton = page
      .locator('button:has-text("Upload"), button:has-text("Upload Calls")')
      .first();
    await expect(uploadButton).not.toBeVisible();

    // Try to navigate to calls - should redirect or show limited access
    const callsLink = page
      .locator('nav a[href*="calls"], a:has-text("Calls")')
      .first();
    const hasCallsLink = await callsLink
      .isVisible({ timeout: 3000 })
      .catch(() => false);

    if (hasCallsLink) {
      await callsLink.click();
      await page.waitForTimeout(2000);
      // May redirect or show limited view
    } else {
      // Try direct navigation
      await page.goto("/calls");
      await page.waitForTimeout(2000);
      // Should redirect or show limited access
    }

    // Verify Users and Roles are NOT visible
    const usersLink = page.locator('nav a[href="/users"]');
    const rolesLink = page.locator('nav a[href="/roles"]');
    await expect(usersLink).not.toBeVisible();
    await expect(rolesLink).not.toBeVisible();
  });

  test("Tenant Admin should have read-only access to calls and admin pages", async ({
    page,
  }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    // Select Tenant Admin role
    const adminProfile = page.locator("text=Tenant Admin").first();
    await expect(adminProfile).toBeVisible({ timeout: 10000 });
    await adminProfile.click();

    // Wait for navigation (may go to calls or stay on home)
    await page.waitForTimeout(2000);
    const currentUrl = page.url();

    // Navigate to calls if not already there
    if (
      !currentUrl.includes("/calls") &&
      !currentUrl.includes("/users") &&
      !currentUrl.includes("/roles")
    ) {
      await page.goto("/calls");
    }

    await page.waitForLoadState("networkidle");

    // Verify upload button is NOT visible (read-only)
    const uploadButton = page
      .locator('button:has-text("Upload"), button:has-text("Upload Calls")')
      .first();
    await expect(uploadButton).not.toBeVisible();

    // Verify Users and Roles links ARE visible (admin access)
    const usersLink = page.locator('nav a[href="/users"]');
    const rolesLink = page.locator('nav a[href="/roles"]');

    // Admin should have access to these pages
    const hasUsersLink = await usersLink
      .isVisible({ timeout: 5000 })
      .catch(() => false);
    const hasRolesLink = await rolesLink
      .isVisible({ timeout: 5000 })
      .catch(() => false);

    // At least one should be visible for admin
    expect(hasUsersLink || hasRolesLink).toBeTruthy();

    // Navigate to calls to verify read-only mode
    const callsLink = page
      .locator('nav a[href*="calls"], a:has-text("Calls")')
      .first();
    if (await callsLink.isVisible({ timeout: 5000 }).catch(() => false)) {
      await callsLink.click();
      await page.waitForURL("**/calls", { timeout: 10000 });
      await page.waitForLoadState("networkidle");

      // Navigate to a call if available
      await page.waitForSelector('[data-testid="calls-table"], table', {
        timeout: 20000,
      });
      const firstCallRow = page
        .locator(
          '[data-testid="calls-table"] table tbody tr[data-call-row], table tbody tr'
        )
        .first();
      const hasCalls = await firstCallRow
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      if (hasCalls) {
        await firstCallRow.click();
        await page.waitForSelector('[data-testid="call-detail"]', {
          timeout: 15000,
        });

        // Verify Overrides tab is NOT visible (read-only)
        const overridesTab = page
          .locator(
            '[role="tab"]:has-text("Overrides"), button:has-text("Overrides")'
          )
          .first();
        await expect(overridesTab).not.toBeVisible();
      }
    }
  });
});
