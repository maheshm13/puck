import { useEffect, useMemo, useState, type CSSProperties } from "react";
import type { TypographyStyles, TypographyValue } from "../types";
import { useAppStore } from "../store";

export type TypographyBreakpoint = "web" | "tablet" | "mobile";

const BREAKPOINTS: TypographyBreakpoint[] = ["web", "tablet", "mobile"];

const DEFAULT_STYLES: Required<TypographyStyles> = {
  color: "#000000",
  fontSize: "16px",
  fontWeight: "400",
  textDecoration: "none",
  textAlign: "left",
  textTransform: "none",
};

const isLegacyFlatTypography = (
  value: Record<string, unknown> | null | undefined
): boolean => {
  if (!value || typeof value !== "object") return false;

  const hasBreakpointKey = BREAKPOINTS.some((key) => key in value);
  if (hasBreakpointKey) return false;

  return (
    "color" in value ||
    "fontSize" in value ||
    "fontWeight" in value ||
    "textDecoration" in value ||
    "textAlign" in value ||
    "textTransform" in value
  );
};

/** Normalize legacy flat typography values into `{ web, tablet, mobile }`. */
export const normalizeTypographyValue = (
  value?: TypographyValue | TypographyStyles | null
): Required<Record<TypographyBreakpoint, TypographyStyles>> => {
  const empty = {
    web: { ...DEFAULT_STYLES },
    tablet: { ...DEFAULT_STYLES },
    mobile: { ...DEFAULT_STYLES },
  };

  if (!value || typeof value !== "object") {
    return empty;
  }

  if (isLegacyFlatTypography(value as Record<string, unknown>)) {
    const legacy = value as TypographyStyles;
    const web = {
      color: legacy.color ?? DEFAULT_STYLES.color,
      fontSize: legacy.fontSize ?? DEFAULT_STYLES.fontSize,
      fontWeight: legacy.fontWeight ?? DEFAULT_STYLES.fontWeight,
      textDecoration: legacy.textDecoration ?? DEFAULT_STYLES.textDecoration,
      textAlign: legacy.textAlign ?? DEFAULT_STYLES.textAlign,
      textTransform: legacy.textTransform ?? DEFAULT_STYLES.textTransform,
    };

    return {
      web,
      tablet: { ...web },
      mobile: { ...web },
    };
  }

  const responsive = value as TypographyValue;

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

/**
 * Map a width (or Puck viewport width) to a typography breakpoint.
 * Aligned with default Puck viewports: 360 mobile, 768 tablet, 1280+ web.
 */
export const getTypographyBreakpointFromWidth = (
  width?: number | "100%" | TypographyBreakpoint | null
): TypographyBreakpoint => {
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

/** Flat inline styles for one breakpoint — use this in the Puck editor preview. */
export const typographyToStyle = (
  value?: TypographyValue | TypographyStyles | null,
  widthOrBreakpoint?: number | "100%" | TypographyBreakpoint | null
): CSSProperties => {
  const breakpoint = getTypographyBreakpointFromWidth(widthOrBreakpoint);
  const styles = normalizeTypographyValue(value)[breakpoint];

  return {
    color: styles.color,
    fontSize: styles.fontSize,
    fontWeight: styles.fontWeight,
    textDecoration: styles.textDecoration,
    textAlign: styles.textAlign as CSSProperties["textAlign"],
    textTransform: styles.textTransform as CSSProperties["textTransform"],
  };
};

/** CSS variables for responsive typography (for published pages with real media queries). */
export const typographyToCssVars = (
  value?: TypographyValue | TypographyStyles | null,
  prefix = "--puck-typo"
): CSSProperties => {
  const normalized = normalizeTypographyValue(value);
  const vars: Record<string, string> = {};

  for (const breakpoint of BREAKPOINTS) {
    const styles = normalized[breakpoint];
    vars[`${prefix}-${breakpoint}-color`] = styles.color ?? DEFAULT_STYLES.color;
    vars[`${prefix}-${breakpoint}-font-size`] =
      styles.fontSize ?? DEFAULT_STYLES.fontSize;
    vars[`${prefix}-${breakpoint}-font-weight`] =
      styles.fontWeight ?? DEFAULT_STYLES.fontWeight;
    vars[`${prefix}-${breakpoint}-text-decoration`] =
      styles.textDecoration ?? DEFAULT_STYLES.textDecoration;
    vars[`${prefix}-${breakpoint}-text-align`] =
      styles.textAlign ?? DEFAULT_STYLES.textAlign;
    vars[`${prefix}-${breakpoint}-text-transform`] =
      styles.textTransform ?? DEFAULT_STYLES.textTransform;
  }

  return vars as CSSProperties;
};

/**
 * Resolves typography styles for the current context:
 * - Inside Puck editor → uses the active canvas viewport width (so mobile/tablet preview matches)
 * - Outside editor → uses window width
 */
export const useTypographyStyle = (
  value?: TypographyValue | TypographyStyles | null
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

    return typographyToStyle(value, width);
  }, [status, value, viewportWidth, windowWidth]);
};
