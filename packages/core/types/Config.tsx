import type { JSX, ReactElement, ReactNode } from "react";
import { BaseField, Field, Fields } from "./Fields";
import { ComponentData, ComponentMetadata, RootData } from "./Data";

import { AsFieldProps, WithChildren, WithId, WithPuckProps } from "./Utils";
import { AppState } from "./AppState";
import { DefaultComponentProps, DefaultRootFieldProps } from "./Props";
import { Permissions } from "./API";
import { DropZoneProps } from "../components/DropZone/types";
import {
  AssertHasValue,
  FieldsExtension,
  LeftOrExactRight,
  WithDeepSlots,
} from "./Internal";

export type SlotComponent = (props?: Omit<DropZoneProps, "zone">) => ReactNode;

export type PuckComponent<Props> = (
  props: WithId<
    WithPuckProps<{
      [K in keyof Props]: WithDeepSlots<Props[K], SlotComponent>;
    }>
  >
) => JSX.Element;

export type ResolveDataTrigger =
  | "insert"
  | "replace"
  | "load"
  | "force"
  | "move";

type WithPartialProps<T, Props extends DefaultComponentProps> = Omit<
  T,
  "props"
> & {
  props?: Partial<Props>;
};

/**
 * A named, selectable region of a component — its heading, its buttons, its image.
 * Declared on `ComponentConfig.parts`, referenced by `Field["part"]`, and marked on
 * the DOM by spreading `puck.part(name)` in the component's `render`.
 */
export type PartConfig = {
  /** Shown on the part's row in the fields panel. Defaults to the part's key. */
  label?: string;
  labelIcon?: ReactElement;
  /** Set false to hide the part and its fields from the panel entirely. */
  visible?: boolean;
};

export interface ComponentConfigExtensions {}

type ComponentConfigInternal<
  RenderProps extends DefaultComponentProps,
  FieldProps extends DefaultComponentProps,
  DataShape = Omit<ComponentData<FieldProps>, "type">, // NB this doesn't include AllProps, so types will not contain deep slot types. To fix, we require a breaking change.
  UserField extends BaseField = {}
> = {
  render: PuckComponent<RenderProps>;
  label?: string;
  /**
   * Optional preview image(s) shown on hover of the info icon in the Blocks drawer.
   * Pass a string for one image (legacy) or a string[] for a carousel (arrows when > 1).
   */
  previewImage?: string | string[];
  /**
   * Extra terms matched by the Blocks drawer search, for synonyms the label
   * doesn't carry — e.g. `["hero", "banner"]` on a component labelled
   * "Above the fold".
   */
  keywords?: string[];
  defaultProps?: FieldProps;
  fields?: Fields<FieldProps, UserField>;
  /**
   * Selectable regions of this component, keyed by the id used in `Field["part"]` and
   * `puck.part()`. Purely presentational — declaring parts never changes the prop shape
   * or the saved data, so it is safe to add to an already-published component.
   */
  parts?: Record<string, PartConfig>;
  permissions?: Partial<Permissions>;
  inline?: boolean;
  resolveFields?: (
    data: DataShape,
    params: {
      changed: Partial<Record<keyof FieldProps, boolean> & { id: string }>;
      fields: Fields<FieldProps>;
      lastFields: Fields<FieldProps>;
      lastData: DataShape | null;
      metadata: ComponentMetadata;
      appState: AppState;
      parent: ComponentData | null;
    }
  ) => Promise<Fields<FieldProps>> | Fields<FieldProps>;
  resolveData?: (
    data: DataShape,
    params: {
      changed: Partial<Record<keyof FieldProps, boolean> & { id: string }>;
      lastData: DataShape | null;
      metadata: ComponentMetadata;
      trigger: ResolveDataTrigger;
      parent: ComponentData | null;
      root: RootData;
    }
  ) =>
    | Promise<WithPartialProps<DataShape, FieldProps>>
    | WithPartialProps<DataShape, FieldProps>;
  resolvePermissions?: (
    data: DataShape,
    params: {
      changed: Partial<Record<keyof FieldProps, boolean> & { id: string }>;
      lastPermissions: Partial<Permissions>;
      permissions: Partial<Permissions>;
      appState: AppState;
      lastData: DataShape | null;
      parent: ComponentData | null;
    }
  ) => Promise<Partial<Permissions>> | Partial<Permissions>;
  metadata?: ComponentMetadata;
} & ComponentConfigExtensions;

// DEPRECATED - remove old generics in favour of Params
export type ComponentConfig<
  RenderPropsOrParams extends LeftOrExactRight<
    RenderPropsOrParams,
    DefaultComponentProps,
    ComponentConfigParams
  > = DefaultComponentProps,
  FieldProps extends DefaultComponentProps = RenderPropsOrParams extends {
    props: any;
  }
    ? RenderPropsOrParams["props"]
    : RenderPropsOrParams,
  DataShape = Omit<ComponentData<FieldProps>, "type"> // NB this doesn't include AllProps, so types will not contain deep slot types. To fix, we require a breaking change.
> = RenderPropsOrParams extends ComponentConfigParams<
  infer ParamsRenderProps,
  never
>
  ? ComponentConfigInternal<ParamsRenderProps, FieldProps, DataShape, {}>
  : RenderPropsOrParams extends ComponentConfigParams<
      infer ParamsRenderProps,
      infer ParamsFields
    >
  ? ComponentConfigInternal<
      ParamsRenderProps,
      FieldProps,
      DataShape,
      ParamsFields[keyof ParamsFields] & BaseField
    >
  : ComponentConfigInternal<RenderPropsOrParams, FieldProps, DataShape>;

type RootConfigInternal<
  RootProps extends DefaultComponentProps = DefaultComponentProps,
  UserField extends BaseField = {}
> = Partial<
  ComponentConfigInternal<
    WithChildren<RootProps>,
    AsFieldProps<RootProps>,
    RootData<AsFieldProps<RootProps>>,
    UserField
  >
>;

// DEPRECATED - remove old generics in favour of Params
export type RootConfig<
  RootPropsOrParams extends LeftOrExactRight<
    RootPropsOrParams,
    DefaultComponentProps,
    ComponentConfigParams
  > = DefaultComponentProps
> = RootPropsOrParams extends ComponentConfigParams<infer Props, never>
  ? Partial<RootConfigInternal<WithChildren<Props>, {}>>
  : RootPropsOrParams extends ComponentConfigParams<
      infer Props,
      infer UserFields
    >
  ? Partial<
      RootConfigInternal<
        WithChildren<Props>,
        UserFields[keyof UserFields] & BaseField
      >
    >
  : Partial<RootConfigInternal<WithChildren<RootPropsOrParams>>>;

type Category<ComponentName> = {
  components?: ComponentName[];
  title?: string;
  visible?: boolean;
  defaultExpanded?: boolean;
};

export type TypographyConfig = {
  /** Default font-size minimum in px for `type: "typography"` fields. Default: 1 */
  fontSizeMin?: number;
  /** Default font-size maximum in px for `type: "typography"` fields. Default: 90 */
  fontSizeMax?: number;
};

export type SpacingConfig = {
  /** Padding min in px for `type: "spacing"` fields. Default: 0 */
  paddingMin?: number;
  /** Padding max in px for `type: "spacing"` fields. Default: 200 */
  paddingMax?: number;
  /** Margin min in px for `type: "spacing"` fields. Default: 0 */
  marginMin?: number;
  /** Margin max in px for `type: "spacing"` fields. Default: 200 */
  marginMax?: number;
};

type ConfigInternal<
  Props extends DefaultComponents = DefaultComponents,
  RootProps extends DefaultComponentProps = DefaultComponentProps,
  CategoryName extends string = string,
  UserField extends {} = {}
> = {
  categories?: Record<CategoryName, Category<keyof Props>> & {
    other?: Category<keyof Props>;
  };
  components: {
    [ComponentName in keyof Props]: Omit<
      ComponentConfigInternal<
        Props[ComponentName],
        Props[ComponentName],
        Omit<ComponentData<Props[ComponentName]>, "type">,
        UserField
      >,
      "type"
    >;
  };
  root?: RootConfigInternal<RootProps, UserField>;
  /** Project-wide defaults for `type: "typography"` fields */
  typography?: TypographyConfig;
  /** Project-wide defaults for `type: "spacing"` fields */
  spacing?: SpacingConfig;
};

// This _deliberately_ casts as any so the user can pass in something that widens the types
export type DefaultComponents = Record<string, any>;

// DEPRECATED - remove old generics in favour of Params
export type Config<
  PropsOrParams extends LeftOrExactRight<
    PropsOrParams,
    DefaultComponents,
    ConfigParams
  > = DefaultComponents | ConfigParams,
  RootProps extends DefaultComponentProps = any,
  CategoryName extends string = string
> = PropsOrParams extends ConfigParams<
  infer ParamComponents,
  infer ParamRoot,
  infer ParamCategoryName,
  never
>
  ? ConfigInternal<ParamComponents, ParamRoot, ParamCategoryName[number]>
  : PropsOrParams extends ConfigParams<
      infer ParamComponents,
      infer ParamRoot,
      infer ParamCategoryName,
      infer ParamFields
    >
  ? ConfigInternal<
      ParamComponents,
      ParamRoot,
      ParamCategoryName[number],
      ParamFields[keyof ParamFields] & BaseField
    >
  : PropsOrParams extends ConfigParams<
      infer ParamComponents,
      infer ParamRoot,
      infer ParamCategoryName,
      any
    >
  ? ConfigInternal<ParamComponents, ParamRoot, ParamCategoryName[number], {}>
  : ConfigInternal<PropsOrParams, RootProps, CategoryName>;

export type ExtractConfigParams<UserConfig extends ConfigInternal> =
  UserConfig extends ConfigInternal<
    infer PropsOrParams,
    infer RootProps,
    infer CategoryName,
    infer UserField
  >
    ? {
        props: PropsOrParams;
        rootProps: RootProps & DefaultRootFieldProps;
        categoryNames: CategoryName;
        field: UserField extends { type: string } ? UserField : Field;
      }
    : never;

export type ConfigParams<
  Components extends DefaultComponents = DefaultComponents,
  RootProps extends DefaultComponentProps = any,
  CategoryNames extends string[] = string[],
  UserFields extends FieldsExtension = FieldsExtension
> = {
  components?: Components;
  root?: RootProps;
  categories?: CategoryNames;
  fields?: AssertHasValue<UserFields>;
};

export type ComponentConfigParams<
  Props extends DefaultComponentProps = DefaultComponentProps,
  UserFields extends FieldsExtension = never
> = {
  props: Props;
  fields?: AssertHasValue<UserFields>;
};
