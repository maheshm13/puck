import type { BooleanValue } from "../types";

export type BooleanBreakpoint = "web" | "mobile";

const BREAKPOINTS: BooleanBreakpoint[] = ["web", "mobile"];

/** Map width to boolean breakpoint (web / mobile only — no tablet). */
export const getBooleanBreakpointFromWidth = (
  width?: number | "100%" | BooleanBreakpoint | null
): BooleanBreakpoint => {
  if (width === "web" || width === "mobile") {
    return width;
  }

  if (width === "100%" || width == null) {
    return "web";
  }

  return width < 768 ? "mobile" : "web";
};

/** Normalize legacy bare booleans into `{ web, mobile }`. */
export const normalizeBooleanValue = (
  value?: BooleanValue | boolean | null
): Required<Record<BooleanBreakpoint, boolean>> => {
  if (typeof value === "boolean") {
    return { web: value, mobile: value };
  }

  if (!value || typeof value !== "object") {
    return { web: false, mobile: false };
  }

  const web = Boolean(value.web);
  const mobile =
    typeof value.mobile === "boolean" ? value.mobile : web;

  return { web, mobile };
};

/** Resolve a single boolean for the current width / breakpoint. */
export const resolveBooleanValue = (
  value?: BooleanValue | boolean | null,
  widthOrBreakpoint?: number | "100%" | BooleanBreakpoint | null
): boolean => {
  const breakpoint = getBooleanBreakpointFromWidth(widthOrBreakpoint);
  return normalizeBooleanValue(value)[breakpoint];
};

export { BREAKPOINTS as BOOLEAN_BREAKPOINTS };
