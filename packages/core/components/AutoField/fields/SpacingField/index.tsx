import { useMemo } from "react";
import {
  Box,
  ChevronDown,
  Monitor,
  Smartphone,
  Tablet,
} from "lucide-react";
import getClassNameFactory from "../../../../lib/get-class-name-factory";
import {
  buildSpacingOptions,
  normalizeSpacingValue,
  type SpacingBreakpoint,
} from "../../../../lib/spacing";
import { useSyncedDeviceBreakpoint } from "../../../../lib/use-synced-device-breakpoint";
import { useAppStore } from "../../../../store";
import type {
  SpacingBox,
  SpacingStyles,
  SpacingValue,
} from "../../../../types";
import { FieldPropsInternal } from "../..";
import { useDeepField } from "../../lib/use-deep-field";
import inputStyles from "../../styles.module.css";
import styles from "./styles.module.css";

const getClassName = getClassNameFactory("SpacingField", styles);
const getInputClassName = getClassNameFactory("Input", inputStyles);

const DEFAULT_MIN = 0;
const DEFAULT_MAX = 200;

const SIDES: { key: keyof SpacingBox; label: string }[] = [
  { key: "top", label: "Top" },
  { key: "right", label: "Right" },
  { key: "bottom", label: "Bottom" },
  { key: "left", label: "Left" },
];

const SPACING_BREAKPOINTS: SpacingBreakpoint[] = ["web", "tablet", "mobile"];

const DEVICE_TABS: {
  id: SpacingBreakpoint;
  label: string;
  icon: typeof Monitor;
}[] = [
  { id: "web", label: "Web", icon: Monitor },
  { id: "tablet", label: "Tablet", icon: Tablet },
  { id: "mobile", label: "Mobile", icon: Smartphone },
];

const toResponsiveValue = (
  value?: SpacingValue | SpacingStyles | null
) => normalizeSpacingValue(value);

type BoxKind = "padding" | "margin";

export const SpacingField = ({
  field,
  onChange,
  label,
  labelIcon,
  Label,
  id,
  name = id,
  readOnly,
}: FieldPropsInternal) => {
  const value = useDeepField(name) as SpacingValue | SpacingStyles | null;
  const configSpacing = useAppStore((s) => s.config.spacing);
  const [activeDevice, setActiveDevice] =
    useSyncedDeviceBreakpoint(SPACING_BREAKPOINTS);

  const paddingMin =
    field.type === "spacing" && typeof field.paddingMin === "number"
      ? field.paddingMin
      : configSpacing?.paddingMin ?? DEFAULT_MIN;
  const paddingMax =
    field.type === "spacing" && typeof field.paddingMax === "number"
      ? field.paddingMax
      : configSpacing?.paddingMax ?? DEFAULT_MAX;
  const marginMin =
    field.type === "spacing" && typeof field.marginMin === "number"
      ? field.marginMin
      : configSpacing?.marginMin ?? DEFAULT_MIN;
  const marginMax =
    field.type === "spacing" && typeof field.marginMax === "number"
      ? field.marginMax
      : configSpacing?.marginMax ?? DEFAULT_MAX;

  const paddingOptions = useMemo(
    () => buildSpacingOptions(paddingMin, paddingMax),
    [paddingMin, paddingMax]
  );
  const marginOptions = useMemo(
    () => buildSpacingOptions(marginMin, marginMax),
    [marginMin, marginMax]
  );

  const responsiveValue = useMemo(() => toResponsiveValue(value), [value]);
  const current = responsiveValue[activeDevice];

  if (field.type !== "spacing") {
    return null;
  }

  const updateSide = (kind: BoxKind, side: keyof SpacingBox, next: string) => {
    onChange({
      web: {
        padding: { ...responsiveValue.web.padding },
        margin: { ...responsiveValue.web.margin },
      },
      tablet: {
        padding: { ...responsiveValue.tablet.padding },
        margin: { ...responsiveValue.tablet.margin },
      },
      mobile: {
        padding: { ...responsiveValue.mobile.padding },
        margin: { ...responsiveValue.mobile.margin },
      },
      [activeDevice]: {
        padding: { ...current.padding },
        margin: { ...current.margin },
        [kind]: {
          ...current[kind],
          [side]: next,
        },
      },
    } satisfies SpacingValue);
  };

  const renderBoxControls = (
    kind: BoxKind,
    title: string,
    options: { label: string; value: string }[]
  ) => (
    <div className={getClassName("section")}>
      <div className={getClassName("sectionTitle")}>{title}</div>
      <div className={getClassName("grid")}>
        {SIDES.map(({ key, label: sideLabel }) => {
          const sideValue = current[kind][key] || "0px";
          const selectId = `${id}_${activeDevice}_${kind}_${key}`;

          return (
            <div key={`${kind}-${key}`} className={getClassName("row")}>
              <label className={getClassName("rowLabel")} htmlFor={selectId}>
                {sideLabel}
              </label>
              <div className={getClassName("select")}>
                <select
                  id={selectId}
                  className={getInputClassName("input")}
                  disabled={readOnly}
                  value={sideValue}
                  onChange={(e) => updateSide(kind, key, e.target.value)}
                >
                  {!options.some((option) => option.value === sideValue) && (
                    <option value={sideValue}>{sideValue}</option>
                  )}
                  {options.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={18} className={getClassName("selectIcon")} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <Label
      label={label || name}
      icon={labelIcon || <Box size={16} />}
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
                      ? ` ${styles["SpacingField-device--active"] ?? ""}`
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

          {renderBoxControls("padding", "Padding", paddingOptions)}
          {renderBoxControls("margin", "Margin", marginOptions)}
        </fieldset>
      </div>
    </Label>
  );
};
