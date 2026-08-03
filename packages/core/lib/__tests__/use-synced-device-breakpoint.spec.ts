import {
  constrainDesignBreakpoint,
  findViewportForBreakpoint,
  widthToDesignBreakpoint,
} from "../use-synced-device-breakpoint";
import type { Viewport } from "../../types";

describe("use-synced-device-breakpoint helpers", () => {
  describe("widthToDesignBreakpoint", () => {
    it("maps widths to breakpoints", () => {
      expect(widthToDesignBreakpoint(360)).toBe("mobile");
      expect(widthToDesignBreakpoint(767)).toBe("mobile");
      expect(widthToDesignBreakpoint(768)).toBe("tablet");
      expect(widthToDesignBreakpoint(1023)).toBe("tablet");
      expect(widthToDesignBreakpoint(1024)).toBe("web");
      expect(widthToDesignBreakpoint(1280)).toBe("web");
      expect(widthToDesignBreakpoint("100%")).toBe("web");
    });
  });

  describe("constrainDesignBreakpoint", () => {
    it("keeps available breakpoints", () => {
      expect(
        constrainDesignBreakpoint("tablet", ["web", "tablet", "mobile"])
      ).toBe("tablet");
    });

    it("falls back tablet → web when tablet is unavailable", () => {
      expect(constrainDesignBreakpoint("tablet", ["web", "mobile"])).toBe(
        "web"
      );
    });
  });

  describe("findViewportForBreakpoint", () => {
    const viewports: Viewport[] = [
      { width: 360, height: "auto", icon: "Smartphone", label: "Small" },
      { width: 768, height: "auto", icon: "Tablet", label: "Medium" },
      { width: 1280, height: "auto", icon: "Monitor", label: "Large" },
      { width: "100%", height: "auto", icon: "Monitor", label: "Full" },
    ];

    it("prefers matching icons", () => {
      expect(findViewportForBreakpoint("mobile", viewports).width).toBe(360);
      expect(findViewportForBreakpoint("tablet", viewports).width).toBe(768);
      expect(findViewportForBreakpoint("web", viewports).width).toBe(1280);
    });
  });
});
