import { useMemo } from "react";
import {
  ChevronDown,
  Monitor,
  Palette,
  Smartphone,
  Tablet,
} from "lucide-react";
import getClassNameFactory from "../../../../lib/get-class-name-factory";
import {
  buildPxOptions,
  normalizeSurfaceValue,
  type SurfaceBreakpoint,
} from "../../../../lib/surface";
import { useSyncedDeviceBreakpoint } from "../../../../lib/use-synced-device-breakpoint";
import type { SurfaceStyles, SurfaceValue } from "../../../../types";
import { FieldPropsInternal } from "../..";
import { useDeepField } from "../../lib/use-deep-field";
import inputStyles from "../../styles.module.css";
import styles from "./styles.module.css";

const getClassName = getClassNameFactory("SurfaceField", styles);
const getInputClassName = getClassNameFactory("Input", inputStyles);

const DEFAULT_BORDER_WIDTH_MIN = 0;
const DEFAULT_BORDER_WIDTH_MAX = 20;
const DEFAULT_BORDER_RADIUS_MIN = 0;
const DEFAULT_BORDER_RADIUS_MAX = 100;

const SURFACE_BREAKPOINTS: SurfaceBreakpoint[] = ["web", "tablet", "mobile"];

const DEVICE_TABS: {
  id: SurfaceBreakpoint;
  label: string;
  icon: typeof Monitor;
}[] = [
  { id: "web", label: "Web", icon: Monitor },
  { id: "tablet", label: "Tablet", icon: Tablet },
  { id: "mobile", label: "Mobile", icon: Smartphone },
];

const BORDER_STYLE_OPTIONS = [
  { label: "None", value: "none" },
  { label: "Solid", value: "solid" },
  { label: "Dashed", value: "dashed" },
  { label: "Dotted", value: "dotted" },
  { label: "Double", value: "double" },
] as const;

const GRADIENT_DIRECTION_OPTIONS = [
  { label: "To bottom", value: "to bottom" },
  { label: "To top", value: "to top" },
  { label: "To right", value: "to right" },
  { label: "To left", value: "to left" },
  { label: "To bottom right", value: "to bottom right" },
  { label: "To bottom left", value: "to bottom left" },
  { label: "To top right", value: "to top right" },
  { label: "To top left", value: "to top left" },
] as const;

const isValidHex = (color: string) =>
  /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color);

export const SurfaceField = ({
  field,
  onChange,
  label,
  labelIcon,
  Label,
  id,
  name = id,
  readOnly,
}: FieldPropsInternal) => {
  const value = useDeepField(name) as SurfaceValue | SurfaceStyles | null;
  const [activeDevice, setActiveDevice] =
    useSyncedDeviceBreakpoint(SURFACE_BREAKPOINTS);

  const borderWidthMin =
    field.type === "surface" && typeof field.borderWidthMin === "number"
      ? field.borderWidthMin
      : DEFAULT_BORDER_WIDTH_MIN;
  const borderWidthMax =
    field.type === "surface" && typeof field.borderWidthMax === "number"
      ? field.borderWidthMax
      : DEFAULT_BORDER_WIDTH_MAX;
  const borderRadiusMin =
    field.type === "surface" && typeof field.borderRadiusMin === "number"
      ? field.borderRadiusMin
      : DEFAULT_BORDER_RADIUS_MIN;
  const borderRadiusMax =
    field.type === "surface" && typeof field.borderRadiusMax === "number"
      ? field.borderRadiusMax
      : DEFAULT_BORDER_RADIUS_MAX;

  const borderWidthOptions = useMemo(
    () => buildPxOptions(borderWidthMin, borderWidthMax),
    [borderWidthMin, borderWidthMax]
  );
  const borderRadiusOptions = useMemo(
    () => buildPxOptions(borderRadiusMin, borderRadiusMax),
    [borderRadiusMin, borderRadiusMax]
  );

  const responsiveValue = useMemo(
    () => normalizeSurfaceValue(value),
    [value]
  );
  const current = responsiveValue[activeDevice];

  if (field.type !== "surface") {
    return null;
  }

  const update = (patch: Partial<SurfaceStyles>) => {
    onChange({
      web: { ...responsiveValue.web },
      tablet: { ...responsiveValue.tablet },
      mobile: { ...responsiveValue.mobile },
      [activeDevice]: {
        ...current,
        ...patch,
      },
    } satisfies SurfaceValue);
  };

  const renderColorInput = (
    key: "backgroundColor" | "gradientFrom" | "gradientTo" | "borderColor",
    rowLabel: string
  ) => {
    const color = current[key] || "#ffffff";

    return (
      <div className={getClassName("row")}>
        <span className={getClassName("rowLabel")}>{rowLabel}</span>
        <div className={getClassName("colorRow")}>
          <input
            type="color"
            className={getClassName("colorSwatch")}
            value={isValidHex(color) ? color : "#ffffff"}
            disabled={readOnly}
            title={`Pick ${rowLabel.toLowerCase()}`}
            onChange={(e) => update({ [key]: e.target.value })}
          />
          <input
            type="text"
            id={`${id}_${activeDevice}_${key}`}
            className={`${getInputClassName("input")} ${getClassName(
              "hexInput"
            )}`}
            value={color}
            disabled={readOnly}
            placeholder="#ffffff"
            onChange={(e) => update({ [key]: e.target.value })}
          />
        </div>
      </div>
    );
  };

  const renderSelect = (
    key: keyof SurfaceStyles,
    rowLabel: string,
    options: ReadonlyArray<{ label: string; value: string }> | { label: string; value: string }[]
  ) => {
    const selectValue = String(current[key] ?? "");

    return (
      <div className={getClassName("row")}>
        <label
          className={getClassName("rowLabel")}
          htmlFor={`${id}_${activeDevice}_${key}`}
        >
          {rowLabel}
        </label>
        <div className={getClassName("select")}>
          <select
            id={`${id}_${activeDevice}_${key}`}
            className={getInputClassName("input")}
            disabled={readOnly}
            value={selectValue}
            onChange={(e) => update({ [key]: e.target.value })}
          >
            {!options.some((option) => option.value === selectValue) && (
              <option value={selectValue}>{selectValue}</option>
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
  };

  return (
    <Label
      label={label || name}
      icon={labelIcon || <Palette size={16} />}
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
                      ? ` ${styles["SurfaceField-device--active"] ?? ""}`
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

          <div className={getClassName("section")}>
            <div className={getClassName("sectionTitle")}>Background</div>
            <div className={getClassName("typeTabs")}>
              {(["solid", "gradient"] as const).map((type) => {
                const isActive = current.backgroundType === type;

                return (
                  <button
                    key={type}
                    type="button"
                    disabled={readOnly}
                    className={`${getClassName("typeTab")}${
                      isActive
                        ? ` ${styles["SurfaceField-typeTab--active"] ?? ""}`
                        : ""
                    }`}
                    onClick={() => update({ backgroundType: type })}
                  >
                    {type === "solid" ? "Solid" : "Gradient"}
                  </button>
                );
              })}
            </div>

            {current.backgroundType === "gradient" ? (
              <>
                {renderColorInput("gradientFrom", "From color")}
                {renderColorInput("gradientTo", "To color")}
                {renderSelect(
                  "gradientDirection",
                  "Direction",
                  GRADIENT_DIRECTION_OPTIONS
                )}
              </>
            ) : (
              renderColorInput("backgroundColor", "Color")
            )}
          </div>

          <div className={getClassName("section")}>
            <div className={getClassName("sectionTitle")}>Border</div>
            {renderSelect("borderStyle", "Style", BORDER_STYLE_OPTIONS)}
            {renderSelect("borderWidth", "Width", borderWidthOptions)}
            {renderColorInput("borderColor", "Color")}
            {renderSelect("borderRadius", "Radius", borderRadiusOptions)}
          </div>
        </fieldset>
      </div>
    </Label>
  );
};
