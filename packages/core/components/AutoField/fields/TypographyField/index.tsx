import { useMemo } from "react";
import {
  ChevronDown,
  Monitor,
  Smartphone,
  Tablet,
  Type,
} from "lucide-react";
import getClassNameFactory from "../../../../lib/get-class-name-factory";
import {
  normalizeTypographyValue,
  type TypographyBreakpoint,
} from "../../../../lib/typography";
import { useSyncedDeviceBreakpoint } from "../../../../lib/use-synced-device-breakpoint";
import { useAppStore } from "../../../../store";
import type { TypographyStyles, TypographyValue } from "../../../../types";
import { FieldPropsInternal } from "../..";
import { useDeepField } from "../../lib/use-deep-field";
import inputStyles from "../../styles.module.css";
import styles from "./styles.module.css";

const getClassName = getClassNameFactory("TypographyField", styles);
const getInputClassName = getClassNameFactory("Input", inputStyles);

const DEFAULT_FONT_SIZE_MIN = 1;
const DEFAULT_FONT_SIZE_MAX = 90;

const TYPOGRAPHY_BREAKPOINTS: TypographyBreakpoint[] = [
  "web",
  "tablet",
  "mobile",
];

const FONT_WEIGHT_OPTIONS = [
  100, 200, 300, 400, 500, 600, 700, 800, 900,
] as const;

const TEXT_DECORATION_OPTIONS = [
  { label: "None", value: "none" },
  { label: "Underline", value: "underline" },
  { label: "Overline", value: "overline" },
  { label: "Line through", value: "line-through" },
] as const;

const TEXT_ALIGN_OPTIONS = [
  { label: "Left", value: "left" },
  { label: "Center", value: "center" },
  { label: "Right", value: "right" },
  { label: "Justify", value: "justify" },
] as const;

const TEXT_TRANSFORM_OPTIONS = [
  { label: "None", value: "none" },
  { label: "Capitalize", value: "capitalize" },
  { label: "Uppercase", value: "uppercase" },
  { label: "Lowercase", value: "lowercase" },
] as const;

const DEVICE_TABS: {
  id: TypographyBreakpoint;
  label: string;
  icon: typeof Monitor;
}[] = [
  { id: "web", label: "Web", icon: Monitor },
  { id: "tablet", label: "Tablet", icon: Tablet },
  { id: "mobile", label: "Mobile", icon: Smartphone },
];

const isValidHex = (color: string) =>
  /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color);

const buildFontSizeOptions = (min: number, max: number) => {
  const start = Math.max(1, Math.min(min, max));
  const end = Math.max(start, Math.max(min, max));
  const options: { label: string; value: string }[] = [];

  for (let size = start; size <= end; size += 1) {
    const value = `${size}px`;
    options.push({ label: value, value });
  }

  return options;
};

const toResponsiveValue = (
  value?: TypographyValue | TypographyStyles | null
): Required<Record<TypographyBreakpoint, TypographyStyles>> => {
  const normalized = normalizeTypographyValue(value);
  return {
    web: { ...normalized.web },
    tablet: { ...normalized.tablet },
    mobile: { ...normalized.mobile },
  };
};

export const TypographyField = ({
  field,
  onChange,
  label,
  labelIcon,
  Label,
  id,
  name = id,
  readOnly,
}: FieldPropsInternal) => {
  const value = useDeepField(name) as TypographyValue | TypographyStyles | null;
  const configTypography = useAppStore((s) => s.config.typography);
  const [activeDevice, setActiveDevice] = useSyncedDeviceBreakpoint(
    TYPOGRAPHY_BREAKPOINTS
  );

  const fontSizeMin =
    field.type === "typography" && typeof field.fontSizeMin === "number"
      ? field.fontSizeMin
      : configTypography?.fontSizeMin ?? DEFAULT_FONT_SIZE_MIN;
  const fontSizeMax =
    field.type === "typography" && typeof field.fontSizeMax === "number"
      ? field.fontSizeMax
      : configTypography?.fontSizeMax ?? DEFAULT_FONT_SIZE_MAX;

  const fontSizeOptions = useMemo(
    () => buildFontSizeOptions(fontSizeMin, fontSizeMax),
    [fontSizeMin, fontSizeMax]
  );

  const responsiveValue = useMemo(() => toResponsiveValue(value), [value]);
  const current = responsiveValue[activeDevice];

  if (field.type !== "typography") {
    return null;
  }

  const color = current.color || "#000000";
  const fontSize = current.fontSize || `${Math.min(16, fontSizeMax)}px`;
  const fontWeight = current.fontWeight || "400";
  const textDecoration = current.textDecoration || "none";
  const textAlign = current.textAlign || "left";
  const textTransform = current.textTransform || "none";

  const update = (patch: Partial<TypographyStyles>) => {
    onChange({
      web: { ...responsiveValue.web },
      tablet: { ...responsiveValue.tablet },
      mobile: { ...responsiveValue.mobile },
      [activeDevice]: {
        color,
        fontSize,
        fontWeight,
        textDecoration,
        textAlign,
        textTransform,
        ...current,
        ...patch,
      },
    } satisfies TypographyValue);
  };

  return (
    <Label
      label={label || name}
      icon={labelIcon || <Type size={16} />}
      el="div"
      readOnly={readOnly}
    >
      <div className={getClassName()}>
        <fieldset className={getClassName("fieldset")}>
          <div
            className={getClassName("devices")}
            role="tablist"
            aria-label="Device"
          >
            {DEVICE_TABS.map(({ id: deviceId, label: deviceLabel, icon: Icon }) => {
              const isActive = activeDevice === deviceId;

              return (
                <button
                  key={deviceId}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  title={deviceLabel}
                  aria-label={deviceLabel}
                  disabled={readOnly}
                  className={`${getClassName("device")}${
                    isActive
                      ? ` ${styles["TypographyField-device--active"] ?? ""}`
                      : ""
                  }`}
                  onClick={() => setActiveDevice(deviceId)}
                >
                  <Icon size={16} />
                  <span className={getClassName("deviceLabel")}>
                    {deviceLabel}
                  </span>
                </button>
              );
            })}
          </div>

          <div className={getClassName("row")}>
            <span className={getClassName("rowLabel")}>Color</span>
            <div className={getClassName("colorRow")}>
              <input
                type="color"
                className={getClassName("colorSwatch")}
                value={isValidHex(color) ? color : "#000000"}
                disabled={readOnly}
                title="Pick a color"
                onChange={(e) => update({ color: e.target.value })}
              />
              <input
                type="text"
                id={`${id}_${activeDevice}_color`}
                className={`${getInputClassName("input")} ${getClassName(
                  "hexInput"
                )}`}
                value={color}
                disabled={readOnly}
                placeholder="#000000"
                title="Enter hex color code"
                onChange={(e) => update({ color: e.target.value })}
              />
            </div>
          </div>

          <div className={getClassName("row")}>
            <label
              className={getClassName("rowLabel")}
              htmlFor={`${id}_${activeDevice}_fontSize`}
            >
              Font size
            </label>
            <div className={getClassName("select")}>
              <select
                id={`${id}_${activeDevice}_fontSize`}
                className={getInputClassName("input")}
                disabled={readOnly}
                value={fontSize}
                onChange={(e) => update({ fontSize: e.target.value })}
              >
                {!fontSizeOptions.some((option) => option.value === fontSize) && (
                  <option value={fontSize}>{fontSize}</option>
                )}
                {fontSizeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={18} className={getClassName("selectIcon")} />
            </div>
          </div>

          <div className={getClassName("row")}>
            <label
              className={getClassName("rowLabel")}
              htmlFor={`${id}_${activeDevice}_fontWeight`}
            >
              Font weight
            </label>
            <div className={getClassName("select")}>
              <select
                id={`${id}_${activeDevice}_fontWeight`}
                className={getInputClassName("input")}
                disabled={readOnly}
                value={fontWeight}
                onChange={(e) => update({ fontWeight: e.target.value })}
              >
                {!FONT_WEIGHT_OPTIONS.map(String).includes(fontWeight) && (
                  <option value={fontWeight}>{fontWeight}</option>
                )}
                {FONT_WEIGHT_OPTIONS.map((weight) => (
                  <option key={weight} value={String(weight)}>
                    {weight}
                  </option>
                ))}
              </select>
              <ChevronDown size={18} className={getClassName("selectIcon")} />
            </div>
          </div>

          <div className={getClassName("row")}>
            <label
              className={getClassName("rowLabel")}
              htmlFor={`${id}_${activeDevice}_textDecoration`}
            >
              Text decoration
            </label>
            <div className={getClassName("select")}>
              <select
                id={`${id}_${activeDevice}_textDecoration`}
                className={getInputClassName("input")}
                disabled={readOnly}
                value={textDecoration}
                onChange={(e) => update({ textDecoration: e.target.value })}
              >
                {!TEXT_DECORATION_OPTIONS.some(
                  (option) => option.value === textDecoration
                ) && <option value={textDecoration}>{textDecoration}</option>}
                {TEXT_DECORATION_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={18} className={getClassName("selectIcon")} />
            </div>
          </div>

          <div className={getClassName("row")}>
            <label
              className={getClassName("rowLabel")}
              htmlFor={`${id}_${activeDevice}_textAlign`}
            >
              Text align
            </label>
            <div className={getClassName("select")}>
              <select
                id={`${id}_${activeDevice}_textAlign`}
                className={getInputClassName("input")}
                disabled={readOnly}
                value={textAlign}
                onChange={(e) => update({ textAlign: e.target.value })}
              >
                {!TEXT_ALIGN_OPTIONS.some(
                  (option) => option.value === textAlign
                ) && <option value={textAlign}>{textAlign}</option>}
                {TEXT_ALIGN_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={18} className={getClassName("selectIcon")} />
            </div>
          </div>

          <div className={getClassName("row")}>
            <label
              className={getClassName("rowLabel")}
              htmlFor={`${id}_${activeDevice}_textTransform`}
            >
              Text transform
            </label>
            <div className={getClassName("select")}>
              <select
                id={`${id}_${activeDevice}_textTransform`}
                className={getInputClassName("input")}
                disabled={readOnly}
                value={textTransform}
                onChange={(e) => update({ textTransform: e.target.value })}
              >
                {!TEXT_TRANSFORM_OPTIONS.some(
                  (option) => option.value === textTransform
                ) && <option value={textTransform}>{textTransform}</option>}
                {TEXT_TRANSFORM_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={18} className={getClassName("selectIcon")} />
            </div>
          </div>
        </fieldset>
      </div>
    </Label>
  );
};
