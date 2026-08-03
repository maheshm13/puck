import { Outfit, Source_Serif_4, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";

const sans = Outfit({
  subsets: ["latin"],
  variable: "--docs-font-sans",
  display: "swap",
});

const display = Source_Serif_4({
  subsets: ["latin"],
  variable: "--docs-font-display",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--docs-font-mono",
  display: "swap",
});

export default function DocumentationLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className={`${sans.variable} ${display.variable} ${mono.variable}`}>
      {children}
    </div>
  );
}
