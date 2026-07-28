import { useEffect, useMemo, useState, type CSSProperties } from "react";
import type { SpacingBox, SpacingStyles, SpacingValue } from "../types";
import { useAppStore } from "../store";
import {
  getTypographyBreakpointFromWidth,
  type TypographyBreakpoint,
} from "./typography";

export type SpacingBreakpoint = TypographyBreakpoint;

const BREAKPOINTS: SpacingBreakpoint[] = ["web", "tablet", "mobile"];

const DEFAULT_BOX: Required<SpacingBox> = {
  top: "0px",
  right: "0px",
  bottom: "0px",
  left: "0px",
};

const DEFAULT_STYLES: Required<SpacingStyles> = {
  padding: { ...DEFAULT_BOX },
  margin: { ...DEFAULT_BOX },
};

const mergeBox = (
  ...boxes: Array<SpacingBox | undefined>
): Required<SpacingBox> => {
  return {
    top: DEFAULT_BOX.top,
    right: DEFAULT_BOX.right,
    bottom: DEFAULT_BOX.bottom,
    left: DEFAULT_BOX.left,
    ...boxes.reduce<SpacingBox>((acc, box) => ({ ...acc, ...box }), {}),
  };
};

const isLegacyFlatSpacing = (
  value: Record<string, unknown> | null | undefined
): boolean => {
  if (!value || typeof value !== "object") return false;
  const hasBreakpointKey = BREAKPOINTS.some((key) => key in value);
  if (hasBreakpointKey) return false;
  return "padding" in value || "margin" in value;
};

type ResolvedSpacingStyles = {
  padding: Required<SpacingBox>;
  margin: Required<SpacingBox>;
};

/** Normalize spacing values into `{ web, tablet, mobile }`. */
export const normalizeSpacingValue = (
  value?: SpacingValue | SpacingStyles | null
): Record<SpacingBreakpoint, ResolvedSpacingStyles> => {
  const empty: Record<SpacingBreakpoint, ResolvedSpacingStyles> = {
    web: {
      padding: { ...DEFAULT_BOX },
      margin: { ...DEFAULT_BOX },
    },
    tablet: {
      padding: { ...DEFAULT_BOX },
      margin: { ...DEFAULT_BOX },
    },
    mobile: {
      padding: { ...DEFAULT_BOX },
      margin: { ...DEFAULT_BOX },
    },
  };

  if (!value || typeof value !== "object") {
    return empty;
  }

  if (isLegacyFlatSpacing(value as Record<string, unknown>)) {
    const legacy = value as SpacingStyles;
    const web = {
      padding: mergeBox(legacy.padding),
      margin: mergeBox(legacy.margin),
    };
    return { web, tablet: { ...web }, mobile: { ...web } };
  }

  const responsive = value as SpacingValue;

  return {
    web: {
      padding: mergeBox(responsive.web?.padding),
      margin: mergeBox(responsive.web?.margin),
    },
    tablet: {
      padding: mergeBox(responsive.web?.padding, responsive.tablet?.padding),
      margin: mergeBox(responsive.web?.margin, responsive.tablet?.margin),
    },
    mobile: {
      padding: mergeBox(
        responsive.web?.padding,
        responsive.tablet?.padding,
        responsive.mobile?.padding
      ),
      margin: mergeBox(
        responsive.web?.margin,
        responsive.tablet?.margin,
        responsive.mobile?.margin
      ),
    },
  };
};

/** Flat padding/margin CSS for one breakpoint — use in the Puck editor preview. */
export const spacingToStyle = (
  value?: SpacingValue | SpacingStyles | null,
  widthOrBreakpoint?: number | "100%" | SpacingBreakpoint | null
): CSSProperties => {
  const breakpoint = getTypographyBreakpointFromWidth(widthOrBreakpoint);
  const styles = normalizeSpacingValue(value)[breakpoint];

  return {
    paddingTop: styles.padding.top,
    paddingRight: styles.padding.right,
    paddingBottom: styles.padding.bottom,
    paddingLeft: styles.padding.left,
    marginTop: styles.margin.top,
    marginRight: styles.margin.right,
    marginBottom: styles.margin.bottom,
    marginLeft: styles.margin.left,
  };
};

/** CSS variables for published pages with real media queries. */
export const spacingToCssVars = (
  value?: SpacingValue | SpacingStyles | null,
  prefix = "--puck-spacing"
): CSSProperties => {
  const normalized = normalizeSpacingValue(value);
  const vars: Record<string, string> = {};

  for (const breakpoint of BREAKPOINTS) {
    const styles = normalized[breakpoint];
    vars[`${prefix}-${breakpoint}-padding-top`] = styles.padding.top;
    vars[`${prefix}-${breakpoint}-padding-right`] = styles.padding.right;
    vars[`${prefix}-${breakpoint}-padding-bottom`] = styles.padding.bottom;
    vars[`${prefix}-${breakpoint}-padding-left`] = styles.padding.left;
    vars[`${prefix}-${breakpoint}-margin-top`] = styles.margin.top;
    vars[`${prefix}-${breakpoint}-margin-right`] = styles.margin.right;
    vars[`${prefix}-${breakpoint}-margin-bottom`] = styles.margin.bottom;
    vars[`${prefix}-${breakpoint}-margin-left`] = styles.margin.left;
  }

  return vars as CSSProperties;
};

/**
 * Resolves spacing styles for the current context:
 * - Inside Puck editor → active canvas viewport width
 * - Outside editor → window width
 */
export const useSpacingStyle = (
  value?: SpacingValue | SpacingStyles | null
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

    return spacingToStyle(value, width);
  }, [status, value, viewportWidth, windowWidth]);
};

export const buildSpacingOptions = (min: number, max: number) => {
  const start = Math.max(0, Math.min(min, max));
  const end = Math.max(start, Math.max(min, max));
  const options: { label: string; value: string }[] = [
    { label: "Auto", value: "auto" },
  ];

  for (let size = start; size <= end; size += 1) {
    const value = `${size}px`;
    options.push({ label: value, value });
  }

  return options;
};

export { DEFAULT_STYLES as DEFAULT_SPACING_STYLES };
