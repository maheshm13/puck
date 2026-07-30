import { DropZoneProps } from "../components/DropZone/types";
import { Metadata } from "./Data";
import { WithChildren, WithPuckProps } from "./Utils";

/** DOM attributes returned by `puck.part()`, for spreading onto an element. */
export type PartAttributes = { "data-puck-part"?: string };

export type PuckContext = {
  renderDropZone: (props: DropZoneProps) => React.ReactNode;
  metadata: Metadata;
  isEditing: boolean;
  dragRef: ((element: Element | null) => void) | null;
  /**
   * Marks an element as a selectable part of this component, so clicking it on the
   * canvas narrows the fields panel to the fields tagged with the same part id.
   *
   * Spread the result rather than wrapping — a wrapper element would change the
   * component's layout:
   *
   * ```tsx
   * <h1 {...puck.part("heading")}>{title}</h1>
   * {buttons.map((button, i) => <Button {...puck.part("buttons", i)} key={i} />)}
   * ```
   *
   * Pass `index` for a single entry of an `array` field, which also opens that item
   * in the panel. Returns nothing outside the editor, keeping rendered markup clean.
   */
  part: (name: string, index?: number) => PartAttributes;
};

export type DefaultRootFieldProps = {
  title?: string;
};

export type DefaultRootRenderProps<
  Props extends DefaultComponentProps = DefaultRootFieldProps
> = WithPuckProps<WithChildren<Props>>;

export type DefaultRootProps = DefaultRootRenderProps; // Deprecated

export type DefaultComponentProps = { [key: string]: any };
