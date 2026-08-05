"use client";

import type { PuckComponent } from "@/core/types";
import { useTypographyStyle } from "@/core/lib/use-typography-style";
import { useSpacingStyle } from "@/core/lib/use-spacing-style";
import { useBooleanValue } from "@/core/lib/use-boolean-value";
import { useSurfaceStyle } from "@/core/lib/use-surface-style";
import { HeroView, type HeroProps } from "./Hero";

/**
 * Editor / client render — uses design-field hooks so Web/Tablet/Mobile
 * canvas viewports stay in sync. RSC uses the pure `Hero` export instead.
 */
export const HeroInteractive: PuckComponent<HeroProps> = (props) => {
  const resolvedTitleStyle = useTypographyStyle(props.titleStyle);
  const resolvedSubtitleStyle = useTypographyStyle(props.subtitleStyle);
  const resolvedSectionSpacing = useSpacingStyle(props.sectionSpacing);
  const resolvedSectionStyle = useSurfaceStyle(props.sectionStyle);
  const isSubtitleVisible = useBooleanValue(props.showSubtitle);

  return (
    <HeroView
      {...props}
      resolvedTitleStyle={resolvedTitleStyle}
      resolvedSubtitleStyle={resolvedSubtitleStyle}
      resolvedSectionSpacing={resolvedSectionSpacing}
      resolvedSectionStyle={resolvedSectionStyle}
      isSubtitleVisible={isSubtitleVisible}
    />
  );
};

export default HeroInteractive;
