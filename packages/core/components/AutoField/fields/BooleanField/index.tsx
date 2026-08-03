import { useMemo } from "react";
import { Monitor, Smartphone, ToggleLeft } from "lucide-react";
import getClassNameFactory from "../../../../lib/get-class-name-factory";
import {
  normalizeBooleanValue,
  type BooleanBreakpoint,
} from "../../../../lib/boolean";
import { useSyncedDeviceBreakpoint } from "../../../../lib/use-synced-device-breakpoint";
import type { BooleanValue } from "../../../../types";
import { FieldPropsInternal } from "../..";
import { useDeepField } from "../../lib/use-deep-field";
import styles from "./styles.module.css";

const getClassName = getClassNameFactory("BooleanField", styles);

const BOOLEAN_BREAKPOINTS: BooleanBreakpoint[] = ["web", "mobile"];

const DEVICE_TABS: {
  id: BooleanBreakpoint;
  label: string;
  icon: typeof Monitor;
}[] = [
  { id: "web", label: "Web", icon: Monitor },
  { id: "mobile", label: "Mobile", icon: Smartphone },
];

export const BooleanField = ({
  field,
  onChange,
  label,
  labelIcon,
  Label,
  id,
  name = id,
  readOnly,
}: FieldPropsInternal) => {
  const value = useDeepField(name) as BooleanValue | boolean | null;
  const [activeDevice, setActiveDevice] =
    useSyncedDeviceBreakpoint(BOOLEAN_BREAKPOINTS);

  const responsiveValue = useMemo(
    () => normalizeBooleanValue(value),
    [value]
  );
  const checked = responsiveValue[activeDevice];

  if (field.type !== "boolean") {
    return null;
  }

  const setChecked = (next: boolean) => {
    onChange({
      web: responsiveValue.web,
      mobile: responsiveValue.mobile,
      [activeDevice]: next,
    } satisfies BooleanValue);
  };

  return (
    <Label
      label={label || name}
      icon={labelIcon || <ToggleLeft size={16} />}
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
                      ? ` ${styles["BooleanField-device--active"] ?? ""}`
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
            <span className={getClassName("rowLabel")}>
              {activeDevice === "web" ? "Web" : "Mobile"}
            </span>
            <div style={{ alignItems: "center", display: "flex", gap: 8 }}>
              <span className={getClassName("state")}>
                {checked ? "On" : "Off"}
              </span>
              <button
                type="button"
                id={id}
                role="switch"
                aria-checked={checked}
                aria-label={label || name}
                disabled={readOnly}
                className={`${getClassName("toggle")}${
                  checked ? ` ${styles["BooleanField-toggle--on"] ?? ""}` : ""
                }`}
                onClick={() => setChecked(!checked)}
              >
                <span className={getClassName("toggleThumb")} />
              </button>
            </div>
          </div>
        </fieldset>
      </div>
    </Label>
  );
};
