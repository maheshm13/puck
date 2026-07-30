import type { ReactElement } from "react";
import type { BaseField, Field, PartAttributes, PartConfig } from "../types";

export const PART_ATTR = "data-puck-part";
export const COMPONENT_ATTR = "data-puck-component";

/**
 * A part id is the part name, optionally suffixed with an array index:
 * `"heading"`, `"buttons[1]"`.
 */
export const encodePartId = (name: string, index?: number) =>
  typeof index === "number" ? `${name}[${index}]` : name;

const indexRe = /^(.*)\[(\d+)\]$/;

export const parsePartId = (
  partId: string
): { name: string; index?: number } => {
  const match = indexRe.exec(partId);

  if (!match) return { name: partId };

  return { name: match[1], index: Number(match[2]) };
};

/**
 * `puck.part()` inside the editor. Module-level so its identity is stable and it can be
 * dropped into a memoized `PuckContext` without invalidating it.
 */
export const editorPart = (name: string, index?: number): PartAttributes => ({
  [PART_ATTR]: encodePartId(name, index),
});

/**
 * `puck.part()` outside the editor. Parts are an authoring affordance, so rendered
 * output stays free of the extra attribute.
 */
export const noopPart = (): PartAttributes => ({});

/**
 * Find the part that owns `target`, by walking up to `componentEl`.
 *
 * Stops at the first nested component boundary, so a click on a component sitting
 * inside a slot is never misattributed to the enclosing component's part — that inner
 * component owns its own selection.
 */
export const findPartId = (
  target: Element | null,
  componentEl: Element
): string | null => {
  let node: Element | null = target;

  while (node && node !== componentEl) {
    if (node.hasAttribute(COMPONENT_ATTR)) return null;

    const partId = node.getAttribute(PART_ATTR);

    if (partId) return partId;

    node = node.parentElement;
  }

  return null;
};

/** Every part id currently marked in `componentEl`'s own subtree. */
export const findPartIdsInComponent = (componentEl: Element): string[] => {
  const found: string[] = [];

  componentEl.querySelectorAll(`[${PART_ATTR}]`).forEach((el) => {
    const boundary = el.closest(`[${COMPONENT_ATTR}]`);

    // Belongs to a component nested inside this one
    if (boundary && boundary !== componentEl) return;

    const partId = el.getAttribute(PART_ATTR);

    if (partId) found.push(partId);
  });

  return found;
};

/**
 * Locate the element marked with `partId` inside `componentEl`, ignoring identically
 * named parts that belong to nested components.
 */
export const findPartElement = (
  componentEl: Element,
  partId: string
): HTMLElement | null => {
  const candidates = Array.from(
    componentEl.querySelectorAll<HTMLElement>(
      `[${PART_ATTR}="${CSS.escape(partId)}"]`
    )
  );

  return (
    candidates.find((candidate) => {
      const boundary = candidate.closest(`[${COMPONENT_ATTR}]`);

      return !boundary || boundary === componentEl;
    }) ?? null
  );
};

/**
 * Part hit by the click currently being dispatched, written by the canvas capture
 * listener and read by `DraggableComponent`'s own click handler so it can tell a
 * drill-in from a plain component click. Safe as a single global: event dispatch is
 * synchronous, so only one click is ever in flight.
 */
export const lastClickedPart: { current: string | null } = { current: null };

export type PartGroup = {
  name: string;
  label: string;
  labelIcon?: ReactElement;
  fieldNames: string[];
};

/**
 * One row of the fields panel at component level: either a field rendered inline, or a
 * part the user can drill into.
 */
export type PartLayoutEntry =
  | { type: "field"; fieldName: string }
  | { type: "part"; name: string };

export type PartLayout = {
  entries: PartLayoutEntry[];
  groups: Record<string, PartGroup>;
};

/**
 * Split fields into component-level rows and part groups.
 *
 * Declaration order is preserved: a part's row takes the position of its first field,
 * so the ordering the component author chose still drives the panel.
 */
export const buildPartLayout = (
  fields: Record<string, Field | undefined>,
  parts?: Record<string, PartConfig>
): PartLayout => {
  const groups: Record<string, PartGroup> = {};
  const entries: PartLayoutEntry[] = [];

  for (const fieldName of Object.keys(fields)) {
    const field = fields[fieldName];

    if (!field) continue;

    const partName = (field as BaseField).part;

    // Slot fields are edited on the canvas, so they never occupy a panel row and must
    // not be the sole reason a part group exists.
    if (!partName || field.type === "slot") {
      entries.push({ type: "field", fieldName });
      continue;
    }

    const partConfig = parts?.[partName];

    if (partConfig?.visible === false) continue;

    if (!groups[partName]) {
      groups[partName] = {
        name: partName,
        label: partConfig?.label ?? partName,
        labelIcon: partConfig?.labelIcon,
        fieldNames: [],
      };

      entries.push({ type: "part", name: partName });
    }

    groups[partName].fieldNames.push(fieldName);
  }

  return { entries, groups };
};

/**
 * The id under which an `array` field's expand/collapse state is stored, matching the
 * id `AutoFieldPrivate` gives the field.
 */
export const getArrayFieldId = (componentId: string, fieldName: string) =>
  `${componentId}_array_${fieldName}`;
