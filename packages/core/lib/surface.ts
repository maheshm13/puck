import { useEffect, useMemo, useState, type CSSProperties } from "react";
import type { SurfaceStyles, SurfaceValue } from "../types";
import { useAppStore } from "../store";
import {
  getTypographyBreakpointFromWidth,
  type TypographyBreakpoint,
} from "./typography";

export type SurfaceBreakpoint = TypographyBreakpoint;

const BREAKPOINTS: SurfaceBreakpoint[] = ["web", "tablet", "mobile"];

const DEFAULT_STYLES: Required<SurfaceStyles> = {
  backgroundType: "solid",
  backgroundColor: "#ffffff",
  gradientFrom: "#ffffff",
  gradientTo: "#e5e7eb",
  gradientDirection: "to bottom",
  borderWidth: "0px",
  borderStyle: "none",
  borderColor: "#e5e7eb",
  borderRadius: "0px",
};

const isLegacyFlatSurface = (
  value: Record<string, unknown> | null | undefined
): boolean => {
  if (!value || typeof value !== "object") return false;
  const hasBreakpointKey = BREAKPOINTS.some((key) => key in value);
  if (hasBreakpointKey) return false;

  return (
    "backgroundType" in value ||
    "backgroundColor" in value ||
    "gradientFrom" in value ||
    "borderWidth" in value ||
    "borderStyle" in value ||
    "borderColor" in value ||
    "borderRadius" in value
  );
};

/** Normalize surface values into `{ web, tablet, mobile }`. */
export const normalizeSurfaceValue = (
  value?: SurfaceValue | SurfaceStyles | null
): Required<Record<SurfaceBreakpoint, Required<SurfaceStyles>>> => {
  const empty = {
    web: { ...DEFAULT_STYLES },
    tablet: { ...DEFAULT_STYLES },
    mobile: { ...DEFAULT_STYLES },
  };

  if (!value || typeof value !== "object") {
    return empty;
  }

  if (isLegacyFlatSurface(value as Record<string, unknown>)) {
    const legacy = { ...DEFAULT_STYLES, ...(value as SurfaceStyles) };
    return {
      web: legacy,
      tablet: { ...legacy },
      mobile: { ...legacy },
    };
  }

  const responsive = value as SurfaceValue;

  return {
    web: { ...DEFAULT_STYLES, ...responsive.web },
    tablet: {
      ...DEFAULT_STYLES,
      ...responsive.web,
      ...responsive.tablet,
    },
    mobile: {
      ...DEFAULT_STYLES,
      ...responsive.web,
      ...responsive.tablet,
      ...responsive.mobile,
    },
  };
};

const stylesToCss = (styles: Required<SurfaceStyles>): CSSProperties => {
  const background =
    styles.backgroundType === "gradient"
      ? `linear-gradient(${styles.gradientDirection}, ${styles.gradientFrom}, ${styles.gradientTo})`
      : styles.backgroundColor;

  return {
    background,
    borderWidth: styles.borderWidth,
    borderStyle: styles.borderStyle === "none" ? "none" : styles.borderStyle,
    borderColor: styles.borderColor,
    borderRadius: styles.borderRadius,
  };
};

/** Flat CSS for one breakpoint — use in the Puck editor preview. */
export const surfaceToStyle = (
  value?: SurfaceValue | SurfaceStyles | null,
  widthOrBreakpoint?: number | "100%" | SurfaceBreakpoint | null
): CSSProperties => {
  const breakpoint = getTypographyBreakpointFromWidth(widthOrBreakpoint);
  return stylesToCss(normalizeSurfaceValue(value)[breakpoint]);
};

/** CSS variables for published pages with real media queries. */
export const surfaceToCssVars = (
  value?: SurfaceValue | SurfaceStyles | null,
  prefix = "--puck-surface"
): CSSProperties => {
  const normalized = normalizeSurfaceValue(value);
  const vars: Record<string, string> = {};

  for (const breakpoint of BREAKPOINTS) {
    const styles = normalized[breakpoint];
    const css = stylesToCss(styles);
    vars[`${prefix}-${breakpoint}-background`] = String(css.background ?? "");
    vars[`${prefix}-${breakpoint}-border-width`] = styles.borderWidth;
    vars[`${prefix}-${breakpoint}-border-style`] = styles.borderStyle;
    vars[`${prefix}-${breakpoint}-border-color`] = styles.borderColor;
    vars[`${prefix}-${breakpoint}-border-radius`] = styles.borderRadius;
  }

  return vars as CSSProperties;
};

/**
 * Resolves surface styles for the current context:
 * - Inside Puck editor → active canvas viewport width
 * - Outside editor → window width
 */
export const useSurfaceStyle = (
  value?: SurfaceValue | SurfaceStyles | null
): CSSProperties => {
  const status = useAppStore((s) => s.status);
  const viewportWidth = useAppStore((s) => s.state.ui.viewports.current.width);
  const [windowWidth, setWindowWidth] = useState<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const update = () => setWindowWidth(window.innerWidth);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return useMemo(() => {
    const width =
      status === "READY" ? viewportWidth : windowWidth ?? viewportWidth;

    return surfaceToStyle(value, width);
  }, [status, value, viewportWidth, windowWidth]);
};

export const buildPxOptions = (min: number, max: number) => {
  const start = Math.max(0, Math.min(min, max));
  const end = Math.max(start, Math.max(min, max));
  const options: { label: string; value: string }[] = [];

  for (let size = start; size <= end; size += 1) {
    const value = `${size}px`;
    options.push({ label: value, value });
  }

  return options;
};

export { DEFAULT_STYLES as DEFAULT_SURFACE_STYLES };
