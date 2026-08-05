"use client";

import { useEffect, useMemo, useState } from "react";
import type { BooleanValue } from "../types";
import { useAppStore } from "../store";
import { resolveBooleanValue } from "./boolean";

/**
 * Resolves boolean for the current context:
 * - Inside Puck editor → active canvas viewport width
 * - Outside editor → window width
 */
export const useBooleanValue = (
  value?: BooleanValue | boolean | null
): boolean => {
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

    return resolveBooleanValue(value, width);
  }, [status, value, viewportWidth, windowWidth]);
};
