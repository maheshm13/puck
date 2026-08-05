"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import type { SurfaceStyles, SurfaceValue } from "../types";
import { useAppStore } from "../store";
import { surfaceToStyle } from "./surface";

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
