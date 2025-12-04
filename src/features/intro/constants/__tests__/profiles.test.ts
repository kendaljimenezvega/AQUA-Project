import { describe, it, expect } from "vitest";
import { PROFILES } from "../profiles";
import type { ProfileOption } from "../../types";

describe("PROFILES - FR1 Role Picker Compliance", () => {
  it("should contain 6 profiles (5 operational + 1 disabled Platform Admin per US11)", () => {
    expect(PROFILES).toHaveLength(6);
  });

  it("should include all PRD-required roles", () => {
    const roleIds = PROFILES.map((p) => p.id);
    const requiredRoles = ["qc", "csa", "supervisor", "viewer", "tenant-admin"];

    requiredRoles.forEach((roleId) => {
      expect(roleIds).toContain(roleId);
    });
  });

  it("should not include SuperAdmin (out of scope)", () => {
    const roleIds = PROFILES.map((p) => p.id);
    expect(roleIds).not.toContain("super-admin");
    expect(roleIds).not.toContain("superadmin");
    // Platform Admin is different from SuperAdmin and should be included (but disabled)
    expect(roleIds).toContain("platform-admin");
  });

  it("should have QC role with correct properties", () => {
    const qc = PROFILES.find((p) => p.id === "qc");
    expect(qc).toBeDefined();
    expect(qc?.label).toBe("Quality Control");
    expect(qc?.initials).toBe("QC");
    expect(qc?.color).toBe("blue");
    expect(qc?.defaultRoute).toBe("/calls");
  });

  it("should have CSA role with correct properties", () => {
    const csa = PROFILES.find((p) => p.id === "csa");
    expect(csa).toBeDefined();
    expect(csa?.label).toBe("Customer Support Agent");
    expect(csa?.initials).toBe("CSA");
    expect(csa?.color).toBe("blue");
    expect(csa?.defaultRoute).toBe("/calls");
  });

  it("should have Supervisor role with correct properties", () => {
    const supervisor = PROFILES.find((p) => p.id === "supervisor");
    expect(supervisor).toBeDefined();
    expect(supervisor?.label).toBe("Supervisor");
    expect(supervisor?.initials).toBe("SU");
    expect(supervisor?.color).toBe("green");
    expect(supervisor?.defaultRoute).toBe("/analytics");
  });

  it("should have Viewer role with correct properties", () => {
    const viewer = PROFILES.find((p) => p.id === "viewer");
    expect(viewer).toBeDefined();
    expect(viewer?.label).toBe("Viewer");
    expect(viewer?.initials).toBe("VW");
    expect(viewer?.color).toBe("grey");
    expect(viewer?.defaultRoute).toBe("/analytics");
  });

  it("should have Tenant Admin role with correct properties", () => {
    const tenantAdmin = PROFILES.find((p) => p.id === "tenant-admin");
    expect(tenantAdmin).toBeDefined();
    expect(tenantAdmin?.label).toBe("Tenant Admin");
    expect(tenantAdmin?.initials).toBe("TA");
    expect(tenantAdmin?.color).toBe("yellow");
    expect(tenantAdmin?.defaultRoute).toBe("/agents");
  });

  it("should have Platform Admin role with disabled property (US11 requirement)", () => {
    const platformAdmin = PROFILES.find((p) => p.id === "platform-admin");
    expect(platformAdmin).toBeDefined();
    expect(platformAdmin?.label).toBe("Platform Admin");
    expect(platformAdmin?.initials).toBe("PA");
    expect(platformAdmin?.color).toBe("grey");
    expect(platformAdmin?.defaultRoute).toBe("/");
    expect(platformAdmin?.disabled).toBe(true);
  });

  it("should have unique IDs for all profiles", () => {
    const ids = PROFILES.map((p) => p.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });

  it("should have valid default routes", () => {
    const validRoutes = ["/calls", "/analytics", "/agents", "/"];
    PROFILES.forEach((profile) => {
      expect(validRoutes).toContain(profile.defaultRoute);
      expect(profile.defaultRoute).toMatch(/^\//); // Should start with /
    });
  });

  it("should have valid color values", () => {
    const validColors: ProfileOption["color"][] = [
      "blue",
      "yellow",
      "green",
      "red",
      "grey",
    ];
    PROFILES.forEach((profile) => {
      expect(validColors).toContain(profile.color);
    });
  });

  it("should have non-empty labels and initials", () => {
    PROFILES.forEach((profile) => {
      expect(profile.label).toBeTruthy();
      expect(profile.label.length).toBeGreaterThan(0);
      expect(profile.initials).toBeTruthy();
      expect(profile.initials.length).toBeGreaterThan(0);
    });
  });
});

