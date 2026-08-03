"use client";

import { useCallback, useMemo } from "react";
import { useOptionalCanvasFrame } from "./frame-context";
import { getZoomConfig } from "./get-zoom-config";
import { useAppStore, useAppStoreApi } from "../store";
import type { Viewport } from "../types";

/**
 * Shared design-field breakpoints. Keep this as the single source of truth so
 * new responsive fields (and custom fieldTypes) can sync with the canvas the same way.
 */
export type DesignBreakpoint = "web" | "tablet" | "mobile";

export const DESIGN_BREAKPOINTS: DesignBreakpoint[] = [
  "web",
  "tablet",
  "mobile",
];

const BREAKPOINT_ICONS: Record<DesignBreakpoint, string> = {
  mobile: "Smartphone",
  tablet: "Tablet",
  web: "Monitor",
};

const FALLBACK_VIEWPORTS: Record<DesignBreakpoint, Viewport> = {
  mobile: { width: 360, height: "auto", icon: "Smartphone", label: "Small" },
  tablet: { width: 768, height: "auto", icon: "Tablet", label: "Medium" },
  web: { width: 1280, height: "auto", icon: "Monitor", label: "Large" },
};

/** Same thresholds as typography / spacing / surface helpers. */
export const widthToDesignBreakpoint = (
  width?: number | "100%" | DesignBreakpoint | null
): DesignBreakpoint => {
  if (width === "web" || width === "tablet" || width === "mobile") {
    return width;
  }

  if (width === "100%" || width == null) {
    return "web";
  }

  if (width < 768) {
    return "mobile";
  }

  if (width < 1024) {
    return "tablet";
  }

  return "web";
};

/** Map a canvas breakpoint onto the tabs a field actually exposes (e.g. boolean has no tablet). */
export const constrainDesignBreakpoint = <T extends DesignBreakpoint>(
  breakpoint: DesignBreakpoint,
  available: readonly T[]
): T => {
  if (available.includes(breakpoint as T)) {
    return breakpoint as T;
  }

  if (
    breakpoint === "tablet" &&
    available.includes("web" as T)
  ) {
    return "web" as T;
  }

  return available[0];
};

/** Pick the configured viewport that best matches a design breakpoint. */
export const findViewportForBreakpoint = (
  breakpoint: DesignBreakpoint,
  viewports: Viewport[]
): Viewport => {
  const preferredIcon = BREAKPOINT_ICONS[breakpoint];
  const byIcon = viewports.find((viewport) => viewport.icon === preferredIcon);
  if (byIcon) {
    return byIcon;
  }

  const numeric = viewports.filter(
    (viewport): viewport is Viewport & { width: number } =>
      typeof viewport.width === "number"
  );

  if (breakpoint === "mobile") {
    const mobiles = numeric
      .filter((viewport) => widthToDesignBreakpoint(viewport.width) === "mobile")
      .sort((a, b) => a.width - b.width);
    return mobiles[0] ?? FALLBACK_VIEWPORTS.mobile;
  }

  if (breakpoint === "tablet") {
    const tablets = numeric.filter(
      (viewport) => widthToDesignBreakpoint(viewport.width) === "tablet"
    );
    return tablets[0] ?? FALLBACK_VIEWPORTS.tablet;
  }

  const desktops = numeric
    .filter((viewport) => widthToDesignBreakpoint(viewport.width) === "web")
    .sort((a, b) => b.width - a.width);
  return desktops[0] ?? FALLBACK_VIEWPORTS.web;
};

/**
 * Two-way sync between design-field device tabs and the canvas viewport.
 *
 * - Canvas → tabs: active tab follows `ui.viewports.current.width`
 * - Tabs → canvas: selecting a tab switches the editor viewport (and auto-zoom)
 *
 * Pass the breakpoints your field supports, e.g. `["web","tablet","mobile"]`
 * or `["web","mobile"]` for boolean. Future fields should use this hook the same way.
 */
export const useSyncedDeviceBreakpoint = <T extends DesignBreakpoint>(
  availableBreakpoints: readonly T[]
): [T, (next: T) => void] => {
  const appStoreApi = useAppStoreApi();
  const frame = useOptionalCanvasFrame();
  const viewportWidth = useAppStore((s) => s.state.ui.viewports.current.width);

  const activeDevice = useMemo(
    () =>
      constrainDesignBreakpoint(
        widthToDesignBreakpoint(viewportWidth),
        availableBreakpoints
      ),
    [availableBreakpoints, viewportWidth]
  );

  const setActiveDevice = useCallback(
    (next: T) => {
      const {
        setUi,
        viewports,
        zoomConfig,
        setZoomConfig,
        state,
      } = appStoreApi.getState();

      const matched = findViewportForBreakpoint(next, viewports);

      // Already on this viewport (e.g. re-clicking the active tab) — no-op.
      if (state.ui.viewports.current.width === matched.width) {
        return;
      }

      const uiViewport = {
        ...matched,
        height: matched.height || ("auto" as const),
        zoom: zoomConfig.zoom,
      };

      setUi({
        viewports: {
          ...state.ui.viewports,
          current: uiViewport,
        },
      });

      const frameEl = frame?.frameRef.current;
      if (frameEl) {
        setZoomConfig(getZoomConfig(uiViewport, frameEl, zoomConfig.zoom));
      }
    },
    [appStoreApi, frame]
  );

  return [activeDevice, setActiveDevice];
};
