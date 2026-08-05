/* eslint-disable @next/next/no-img-element */
import React, { ReactNode, type CSSProperties } from "react";
import styles from "./styles.module.css";
import { getClassNameFactory } from "@/core/lib";
import { Button } from "@/core/components/Button";
import { Section } from "../../components/Section";
import {
  PuckComponent,
  RichText,
  Slot,
  BooleanValue,
  SpacingValue,
  SurfaceValue,
  TypographyValue,
} from "@/core/types";
import { typographyToStyle } from "@/core/lib/typography";
import { spacingToStyle } from "@/core/lib/spacing";
import { resolveBooleanValue } from "@/core/lib/boolean";
import { surfaceToStyle } from "@/core/lib/surface";

const getClassName = getClassNameFactory("Hero", styles);

export type HeroProps = {
  quote?: { index: number; label: string };
  title: string | ReactNode;
  titleStyle?: TypographyValue;
  subtitle?: string;
  subtitleStyle?: TypographyValue;
  showSubtitle?: BooleanValue;
  description: RichText;
  align?: string;
  padding: string;
  sectionSpacing?: SpacingValue;
  sectionStyle?: SurfaceValue;
  image?: {
    content?: Slot;
    mode?: "inline" | "background" | "custom";
    url?: string;
  };
  buttons: {
    label: string;
    href: string;
    variant?: "primary" | "secondary";
  }[];
};

type HeroRenderProps = Parameters<PuckComponent<HeroProps>>[0];

export type HeroViewProps = HeroRenderProps & {
  resolvedTitleStyle: CSSProperties;
  resolvedSubtitleStyle: CSSProperties;
  resolvedSectionSpacing: CSSProperties;
  resolvedSectionStyle: CSSProperties;
  isSubtitleVisible: boolean;
};

/** Presentational Hero — safe for RSC when styles are pre-resolved. */
export const HeroView = ({
  align,
  title,
  subtitle,
  description,
  buttons,
  padding,
  image,
  puck,
  resolvedTitleStyle,
  resolvedSubtitleStyle,
  resolvedSectionSpacing,
  resolvedSectionStyle,
  isSubtitleVisible,
}: HeroViewProps) => {
  return (
    <Section
      className={getClassName({
        left: align === "left",
        center: align === "center",
        hasImageBackground: image?.mode === "background",
      })}
      style={{
        paddingTop: padding,
        paddingBottom: padding,
        ...resolvedSectionSpacing,
        ...resolvedSectionStyle,
      }}
    >
      {image?.mode === "background" && (
        <>
          <div
            className={getClassName("image")}
            style={{
              backgroundImage: `url("${image?.url}")`,
            }}
            {...puck.part("image")}
          ></div>

          <div className={getClassName("imageOverlay")}></div>
        </>
      )}

      <div className={getClassName("inner")}>
        <div className={getClassName("content")}>
          <h1
            className={getClassName("title")}
            style={resolvedTitleStyle}
            {...puck.part("heading")}
          >
            {title}
          </h1>
          {isSubtitleVisible && subtitle ? (
            <p
              className={getClassName("subheading")}
              style={resolvedSubtitleStyle}
              {...puck.part("subtitle")}
            >
              {subtitle}
            </p>
          ) : null}
          <div className={getClassName("subtitle")} {...puck.part("body")}>
            {description}
          </div>
          <div className={getClassName("actions")}>
            {buttons.map((button, i) => (
              <Button
                key={i}
                href={button.href}
                variant={button.variant}
                size="large"
                tabIndex={puck.isEditing ? -1 : undefined}
                {...puck.part("buttons", i)}
              >
                {button.label}
              </Button>
            ))}
          </div>
        </div>

        {align !== "center" && image?.mode === "inline" && image?.url && (
          <div
            style={{
              backgroundImage: `url('${image?.url}')`,
              backgroundSize: "cover",
              backgroundRepeat: "no-repeat",
              backgroundPosition: "center",
              borderRadius: 24,
              height: 356,
              marginLeft: "auto",
              width: "100%",
            }}
            {...puck.part("image")}
          />
        )}

        {align !== "center" && image?.mode === "custom" && image.content && (
          <image.content
            style={{
              height: 356,
              marginLeft: "auto",
              width: "100%",
            }}
          />
        )}
      </div>
    </Section>
  );
};

/**
 * RSC / published render — pure helpers only (defaults to web breakpoint).
 * Editor config should use `HeroInteractive` so canvas viewports stay in sync.
 */
export const Hero: PuckComponent<HeroProps> = (props) => {
  const {
    titleStyle,
    subtitleStyle,
    showSubtitle,
    sectionSpacing,
    sectionStyle,
  } = props;

  return (
    <HeroView
      {...props}
      resolvedTitleStyle={typographyToStyle(titleStyle)}
      resolvedSubtitleStyle={typographyToStyle(subtitleStyle)}
      resolvedSectionSpacing={spacingToStyle(sectionSpacing)}
      resolvedSectionStyle={surfaceToStyle(sectionStyle)}
      isSubtitleVisible={resolveBooleanValue(showSubtitle)}
    />
  );
};

export default Hero;
