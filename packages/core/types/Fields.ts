import { CSSProperties, ReactElement, ReactNode } from "react";
import { DefaultComponentProps, FieldMetadata, UiState } from ".";
import type { Editor, Extensions } from "@tiptap/react";
import {
  EditorState,
  RichTextSelector,
} from "../components/RichTextEditor/types";
import { PuckRichTextOptions } from "../components/RichTextEditor/extension";

type FieldOption = {
  label: string;
  value: string | number | boolean | undefined | null | object;
};

type FieldOptions = Array<FieldOption> | ReadonlyArray<FieldOption>;

export interface BaseField {
  label?: string;
  labelIcon?: ReactElement;
  metadata?: FieldMetadata;
  visible?: boolean;
  /**
   * Associates this field with a named part of the component, declared in
   * `ComponentConfig.parts`. Fields sharing a part are grouped in the fields panel,
   * and the part becomes selectable on the canvas via `puck.part()`.
   *
   * This is presentational only — it does not affect the prop shape or the saved data.
   * Fields with no `part` are treated as belonging to the component as a whole.
   */
  part?: string;
}

export interface TextField extends BaseField {
  type: "text";
  placeholder?: string;
  contentEditable?: boolean;
}

export interface NumberField extends BaseField {
  type: "number";
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number;
}

export interface TextareaField extends BaseField {
  type: "textarea";
  placeholder?: string;
  contentEditable?: boolean;
}

export interface SelectField extends BaseField {
  type: "select";
  options: FieldOptions;
}

export interface RadioField extends BaseField {
  type: "radio";
  options: FieldOptions;
}

export interface RichtextField<
  UserSelector extends RichTextSelector = RichTextSelector
> extends BaseField {
  type: "richtext";
  contentEditable?: boolean;
  initialHeight?: CSSProperties["height"];
  options?: Partial<PuckRichTextOptions>;
  renderMenu?: (props: {
    children: ReactNode;
    editor: Editor | null;
    editorState: EditorState<UserSelector> | null;
    readOnly: boolean;
  }) => ReactNode;
  renderInlineMenu?: (props: {
    children: ReactNode;
    editor: Editor | null;
    editorState: EditorState<UserSelector> | null;
    readOnly: boolean;
  }) => ReactNode;
  tiptap?: {
    selector?: UserSelector;
    extensions?: Extensions;
  };
}

export interface ArrayField<
  Props extends { [key: string]: any }[] = { [key: string]: any }[],
  UserField extends {} = {}
> extends BaseField {
  type: "array";
  arrayFields: {
    [SubPropName in keyof Props[0]]: UserField extends { type: PropertyKey }
      ? Field<Props[0][SubPropName], UserField> | UserField
      : Field<Props[0][SubPropName], UserField>;
  };
  defaultItemProps?: Props[0] | ((index: number) => Props[0]);
  getItemSummary?: (item: Props[0], index?: number) => ReactNode;
  max?: number;
  min?: number;
}

export interface ObjectField<
  Props extends any = { [key: string]: any },
  UserField extends {} = {}
> extends BaseField {
  type: "object";
  objectFields: {
    [SubPropName in keyof Props]: UserField extends { type: PropertyKey }
      ? Field<Props[SubPropName]> | UserField
      : Field<Props[SubPropName]>;
  };
}

// DEPRECATED
export type Adaptor<
  AdaptorParams = {},
  TableShape extends Record<string, any> = {},
  PropShape = TableShape
> = {
  name: string;
  fetchList: (adaptorParams?: AdaptorParams) => Promise<TableShape[] | null>;
  mapProp?: (value: TableShape) => PropShape;
};

type NotUndefined<T> = T extends undefined ? never : T;

// DEPRECATED
export type ExternalFieldWithAdaptor<
  Props extends any = { [key: string]: any }
> = BaseField & {
  type: "external";
  placeholder?: string;
  adaptor: Adaptor<any, any, Props>;
  adaptorParams?: object;
  getItemSummary: (item: NotUndefined<Props>, index?: number) => ReactNode;
};

export type CacheOpts = {
  enabled?: boolean;
};

export interface ExternalField<Props extends any = { [key: string]: any }>
  extends BaseField {
  type: "external";
  cache?: CacheOpts;
  placeholder?: string;
  fetchList: (params: {
    query: string;
    filters: Record<string, any>;
  }) => Promise<any[] | null>;
  mapProp?: (value: any) => Props;
  mapRow?: (value: any) => Record<string, string | number | ReactElement>;
  getItemSummary?: (item: NotUndefined<Props>, index?: number) => ReactNode;
  showSearch?: boolean;
  renderFooter?: (props: { items: any[] }) => ReactElement;
  initialQuery?: string;
  filterFields?: Record<string, Field>;
  initialFilters?: Record<string, any>;
}

export type CustomFieldRender<Value extends any> = (props: {
  field: CustomField<Value>;
  name: string;
  id: string;
  value: Value;
  onChange: (value: Value, uiState?: Partial<UiState>) => void;
  readOnly?: boolean;
}) => ReactElement;

export interface CustomField<Value extends any> extends BaseField {
  type: "custom";
  render: CustomFieldRender<Value>;
  contentEditable?: boolean;
  key?: string;
}

export interface SlotField extends BaseField {
  type: "slot";
  allow?: string[];
  disallow?: string[];
}

export type TypographyStyles = {
  color?: string;
  fontSize?: string;
  fontWeight?: string;
  textDecoration?: string;
  textAlign?: string;
  textTransform?: string;
};

/** Responsive typography value (`web` / `tablet` / `mobile`). */
export type TypographyValue = {
  web?: TypographyStyles;
  tablet?: TypographyStyles;
  mobile?: TypographyStyles;
};

export interface TypographyField extends BaseField {
  type: "typography";
  /** Override config / default font-size minimum (px). Default: 1 */
  fontSizeMin?: number;
  /** Override config / default font-size maximum (px). Default: 90 */
  fontSizeMax?: number;
}

export type SpacingBox = {
  top?: string;
  right?: string;
  bottom?: string;
  left?: string;
};

export type SpacingStyles = {
  padding?: SpacingBox;
  margin?: SpacingBox;
};

/** Responsive spacing value (`web` / `tablet` / `mobile`). */
export type SpacingValue = {
  web?: SpacingStyles;
  tablet?: SpacingStyles;
  mobile?: SpacingStyles;
};

export interface SpacingField extends BaseField {
  type: "spacing";
  /** Padding min in px. Default: 0 */
  paddingMin?: number;
  /** Padding max in px. Default: 200 */
  paddingMax?: number;
  /** Margin min in px. Default: 0 */
  marginMin?: number;
  /** Margin max in px. Default: 200 */
  marginMax?: number;
}

/** Responsive boolean value (`web` / `mobile` only — no tablet). */
export type BooleanValue = {
  web?: boolean;
  mobile?: boolean;
};

export interface BooleanField extends BaseField {
  type: "boolean";
}

export type SurfaceStyles = {
  backgroundType?: "solid" | "gradient";
  backgroundColor?: string;
  gradientFrom?: string;
  gradientTo?: string;
  gradientDirection?: string;
  borderWidth?: string;
  borderStyle?: string;
  borderColor?: string;
  borderRadius?: string;
};

/** Responsive surface value (`web` / `tablet` / `mobile`). */
export type SurfaceValue = {
  web?: SurfaceStyles;
  tablet?: SurfaceStyles;
  mobile?: SurfaceStyles;
};

export interface SurfaceField extends BaseField {
  type: "surface";
  /** Border width min in px. Default: 0 */
  borderWidthMin?: number;
  /** Border width max in px. Default: 20 */
  borderWidthMax?: number;
  /** Border radius min in px. Default: 0 */
  borderRadiusMin?: number;
  /** Border radius max in px. Default: 100 */
  borderRadiusMax?: number;
}

export type Field<ValueType = any, UserField extends {} = {}> =
  | TextField
  | RichtextField
  | NumberField
  | TextareaField
  | SelectField
  | RadioField
  | ArrayField<
      ValueType extends { [key: string]: any }[] ? ValueType : never,
      UserField
    >
  | ObjectField<ValueType, UserField>
  | ExternalField<ValueType>
  | ExternalFieldWithAdaptor<ValueType>
  | CustomField<ValueType>
  | SlotField
  | TypographyField
  | SpacingField
  | BooleanField
  | SurfaceField;

export type Fields<
  ComponentProps extends DefaultComponentProps = DefaultComponentProps,
  UserField extends {} = {}
> = {
  [PropName in keyof Omit<ComponentProps, "editMode">]: UserField extends {
    type: PropertyKey;
  }
    ? Field<ComponentProps[PropName], UserField> | UserField
    : Field<ComponentProps[PropName]>;
};

export type FieldProps<F = Field<any>, ValueType = any> = {
  field: F;
  value: ValueType;
  id?: string;
  onChange: (value: ValueType, uiState?: Partial<UiState>) => void;
  readOnly?: boolean;
};
