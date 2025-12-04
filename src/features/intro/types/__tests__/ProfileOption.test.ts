import { describe, it, expect } from "vitest";
import type { ProfileOption } from "../index";

describe("ProfileOption Type", () => {
  it("should have all required properties", () => {
    const profile: ProfileOption = {
      id: "test-id",
      label: "Test Label",
      initials: "TL",
      color: "blue",
      defaultRoute: "/test-route",
    };

    expect(profile.id).toBe("test-id");
    expect(profile.label).toBe("Test Label");
    expect(profile.initials).toBe("TL");
    expect(profile.color).toBe("blue");
    expect(profile.defaultRoute).toBe("/test-route");
  });

  it("should accept valid color values", () => {
    const validColors: ProfileOption["color"][] = [
      "blue",
      "yellow",
      "green",
      "red",
      "grey",
    ];

    validColors.forEach((color) => {
      const profile: ProfileOption = {
        id: "test",
        label: "Test",
        initials: "T",
        color,
        defaultRoute: "/test",
      };
      expect(profile.color).toBe(color);
    });
  });

  it("should require defaultRoute to be a string starting with /", () => {
    const profile: ProfileOption = {
      id: "test",
      label: "Test",
      initials: "T",
      color: "blue",
      defaultRoute: "/valid-route",
    };

    expect(profile.defaultRoute).toMatch(/^\//);
  });
});

