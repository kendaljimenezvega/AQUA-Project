import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  canManageEntities,
  getCurrentProfile,
  hasProfile,
  getRoleNameFromProfile,
} from "../access-control";
import { useProfileStore } from "@/store/profileStore";
import type { ProfileOption } from "@/features/intro/types";

// Mock the profile store
vi.mock("@/store/profileStore", () => ({
  useProfileStore: {
    getState: vi.fn(),
  },
}));

describe("access-control", () => {
  const mockTenantAdminProfile: ProfileOption = {
    id: "tenant-admin",
    label: "Tenant Admin",
    initials: "TA",
    color: "yellow",
    defaultRoute: "/agents",
  };

  const mockPlatformAdminProfile: ProfileOption = {
    id: "platform-admin",
    label: "Platform Admin",
    initials: "PA",
    color: "grey",
    defaultRoute: "/",
  };

  const mockQcProfile: ProfileOption = {
    id: "qc",
    label: "Quality Control",
    initials: "QC",
    color: "blue",
    defaultRoute: "/calls",
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("canManageEntities", () => {
    it("should return true for tenant-admin", () => {
      vi.mocked(useProfileStore.getState).mockReturnValue({
        selectedProfile: mockTenantAdminProfile,
        selectedAgentId: null,
        setSelectedProfile: vi.fn(),
        setSelectedAgentId: vi.fn(),
        clearProfile: vi.fn(),
      });

      expect(canManageEntities()).toBe(true);
    });

    it("should return true for platform-admin", () => {
      vi.mocked(useProfileStore.getState).mockReturnValue({
        selectedProfile: mockPlatformAdminProfile,
        selectedAgentId: null,
        setSelectedProfile: vi.fn(),
        setSelectedAgentId: vi.fn(),
        clearProfile: vi.fn(),
      });

      expect(canManageEntities()).toBe(true);
    });

    it("should return false for QC role", () => {
      vi.mocked(useProfileStore.getState).mockReturnValue({
        selectedProfile: mockQcProfile,
        selectedAgentId: null,
        setSelectedProfile: vi.fn(),
        setSelectedAgentId: vi.fn(),
        clearProfile: vi.fn(),
      });

      expect(canManageEntities()).toBe(false);
    });

    it("should return false when no profile is selected", () => {
      vi.mocked(useProfileStore.getState).mockReturnValue({
        selectedProfile: null,
        selectedAgentId: null,
        setSelectedProfile: vi.fn(),
        setSelectedAgentId: vi.fn(),
        clearProfile: vi.fn(),
      });

      expect(canManageEntities()).toBe(false);
    });
  });

  describe("getCurrentProfile", () => {
    it("should return the current profile", () => {
      vi.mocked(useProfileStore.getState).mockReturnValue({
        selectedProfile: mockTenantAdminProfile,
        selectedAgentId: null,
        setSelectedProfile: vi.fn(),
        setSelectedAgentId: vi.fn(),
        clearProfile: vi.fn(),
      });

      expect(getCurrentProfile()).toEqual(mockTenantAdminProfile);
    });

    it("should return null when no profile is selected", () => {
      vi.mocked(useProfileStore.getState).mockReturnValue({
        selectedProfile: null,
        selectedAgentId: null,
        setSelectedProfile: vi.fn(),
        setSelectedAgentId: vi.fn(),
        clearProfile: vi.fn(),
      });

      expect(getCurrentProfile()).toBeNull();
    });
  });

  describe("hasProfile", () => {
    it("should return true when profile matches", () => {
      vi.mocked(useProfileStore.getState).mockReturnValue({
        selectedProfile: mockTenantAdminProfile,
        selectedAgentId: null,
        setSelectedProfile: vi.fn(),
        setSelectedAgentId: vi.fn(),
        clearProfile: vi.fn(),
      });

      expect(hasProfile("tenant-admin")).toBe(true);
    });

    it("should return false when profile does not match", () => {
      vi.mocked(useProfileStore.getState).mockReturnValue({
        selectedProfile: mockQcProfile,
        selectedAgentId: null,
        setSelectedProfile: vi.fn(),
        setSelectedAgentId: vi.fn(),
        clearProfile: vi.fn(),
      });

      expect(hasProfile("tenant-admin")).toBe(false);
    });

    it("should return false when no profile is selected", () => {
      vi.mocked(useProfileStore.getState).mockReturnValue({
        selectedProfile: null,
        selectedAgentId: null,
        setSelectedProfile: vi.fn(),
        setSelectedAgentId: vi.fn(),
        clearProfile: vi.fn(),
      });

      expect(hasProfile("tenant-admin")).toBe(false);
    });
  });

  describe("getRoleNameFromProfile", () => {
    it("should map tenant-admin to Entity Administrator", () => {
      expect(getRoleNameFromProfile(mockTenantAdminProfile)).toBe(
        "Entity Administrator"
      );
    });

    it("should map platform-admin to Super Admin", () => {
      expect(getRoleNameFromProfile(mockPlatformAdminProfile)).toBe(
        "Super Admin"
      );
    });

    it("should map qc to Quality Control", () => {
      expect(getRoleNameFromProfile(mockQcProfile)).toBe("Quality Control");
    });

    it("should return null for unknown profile", () => {
      const unknownProfile: ProfileOption = {
        id: "unknown",
        label: "Unknown",
        initials: "UN",
        color: "grey",
        defaultRoute: "/",
      };

      expect(getRoleNameFromProfile(unknownProfile)).toBeNull();
    });

    it("should return null when profile is null", () => {
      expect(getRoleNameFromProfile(null)).toBeNull();
    });
  });
});
