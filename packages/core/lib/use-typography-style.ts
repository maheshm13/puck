"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import type { TypographyStyles, TypographyValue } from "../types";
import { useAppStore } from "../store";
import { typographyToStyle } from "./typography";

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
