import { Loader } from "../../../Loader";
import { rootDroppableId } from "../../../../lib/root-droppable-id";
import { ItemSelector } from "../../../../lib/data/get-item";
import { getSelectorForId } from "../../../../lib/get-selector-for-id";
import { Field, Fields as FieldsType, UiState } from "../../../../types";
import { AutoFieldPrivate } from "../../../AutoField";
import { fieldContextStore } from "../../../AutoField/store";
import { AppStore, useAppStore, useAppStoreApi } from "../../../../store";
import styles from "./styles.module.css";
import { getClassNameFactory } from "../../../../lib";
import {
  memo,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
} from "react";
import { useRegisterFieldsSlice } from "../../../../store/slices/fields";
import { useShallow } from "zustand/react/shallow";
import { StoreApi } from "zustand";
import { ChevronLeft, ChevronRight, Component } from "lucide-react";
import {
  buildPartLayout,
  getArrayFieldId,
  parsePartId,
  PartGroup,
} from "../../../../lib/parts";

const getClassName = getClassNameFactory("PuckFields", styles);
const getPartClassName = getClassNameFactory("PuckFieldsPart", styles);

/** Default part row icon when config does not pass `parts[name].labelIcon`. */
const DefaultPartIcon = <Component size={16} />;

/** Stable identity, so the layout memo isn't invalidated on every store change. */
const EMPTY_FIELDS: Partial<FieldsType> = {};

const DefaultFields = ({
  children,
}: {
  children: ReactNode;
  isLoading: boolean;
  itemSelector?: ItemSelector | null;
}) => {
  return <>{children}</>;
};

const createOnChange =
  (fieldName: string, appStore: StoreApi<AppStore>) =>
  async (value: any, updatedUi?: Partial<UiState>) => {
    const { dispatch, state, selectedItem, resolveComponentData } =
      appStore.getState();

    const { data, ui } = state;
    const { itemSelector } = ui;

    // DEPRECATED: root without props object
    const rootProps = data.root.props || data.root;
    const currentProps = selectedItem ? selectedItem.props : rootProps;

    const newProps = { ...currentProps, [fieldName]: value };

    if (selectedItem && itemSelector) {
      const resolved = await resolveComponentData(
        { ...selectedItem, props: newProps },
        "replace"
      );

      const latestSelector = getSelectorForId(
        appStore.getState().state,
        selectedItem.props.id
      );
      if (!latestSelector) return;

      dispatch({
        type: "replace",
        destinationIndex: latestSelector.index,
        destinationZone: latestSelector.zone || rootDroppableId,
        data: resolved.node,
        ui: updatedUi,
      });

      return;
    }

    if (data.root.props) {
      dispatch({
        type: "replaceRoot",
        root: (
          await resolveComponentData(
            { ...data.root, props: newProps },
            "replace"
          )
        ).node,
        ui: { ...ui, ...updatedUi },
        recordHistory: true,
      });

      return;
    }

    // DEPRECATED: root without props object
    dispatch({
      type: "setData",
      data: { root: newProps },
    });
  };

const FieldsChildInner = ({ fieldName }: { fieldName: string }) => {
  const field = useAppStore((s) => s.fields.fields[fieldName]);
  const isReadOnly = useAppStore(
    (s) =>
      ((s.selectedItem
        ? s.selectedItem.readOnly
        : s.state.data.root.readOnly) || {})[fieldName]
  );

  const id = useAppStore((s) => {
    if (!field) return null;

    return s.selectedItem
      ? `${s.selectedItem.props.id}_${field.type}_${fieldName}`
      : `root_${field.type}_${fieldName}`;
  });

  const permissions = useAppStore(
    useShallow((s) => {
      const { selectedItem, permissions } = s;

      return selectedItem
        ? permissions.getPermissions({ item: selectedItem })
        : permissions.getPermissions({ root: true });
    })
  );

  const appStore = useAppStoreApi();

  const onChange = useCallback(createOnChange(fieldName, appStore), [
    fieldName,
  ]);

  const { visible = true } = field ?? {};

  const fieldStore = useContext(fieldContextStore.ctx);

  useEffect(() => {
    return appStore.subscribe(
      (s) => {
        const data = s.getCurrentData();

        return data.props?.[fieldName];
      },
      (value) => {
        fieldStore.setState({ [fieldName]: value });
      }
    );
  }, [appStore, fieldStore]);

  if (!field || !id || !visible) return null;

  if (field.type === "slot") return null;

  return (
    <div key={id} className={getClassName("field")}>
      <AutoFieldPrivate
        field={field}
        name={fieldName}
        id={id}
        readOnly={!permissions.edit || isReadOnly}
        onChange={onChange}
      />
    </div>
  );
};

const FieldsChild = ({ fieldName }: { fieldName: string }) => {
  const appStore = useAppStoreApi();

  const initialValue = useMemo(() => {
    const value = appStore.getState().getCurrentData().props?.[fieldName];

    return { [fieldName]: value };
  }, []);

  return (
    <fieldContextStore.Provider value={initialValue}>
      <FieldsChildInner fieldName={fieldName} />
    </fieldContextStore.Provider>
  );
};

const FieldsChildMemo = memo(FieldsChild);

/**
 * A drill-in row for one part of the component. Always rendered, even when the part has
 * no matching element on the canvas — the panel, not the canvas, is what guarantees
 * every field stays reachable.
 */
const PartRow = ({
  group,
  onSelect,
}: {
  group: PartGroup;
  onSelect: (name: string) => void;
}) => (
  <button
    type="button"
    className={getPartClassName("row")}
    onClick={() => onSelect(group.name)}
  >
    <div className={getPartClassName("rowIcon")}>
      {group.labelIcon ?? DefaultPartIcon}
    </div>
    <div className={getPartClassName("rowLabel")}>{group.label}</div>
    <div className={getPartClassName("rowCount")}>{group.fieldNames.length}</div>
    <ChevronRight size={16} className={getPartClassName("rowChevron")} />
  </button>
);

const PartHeader = ({
  group,
  onBack,
}: {
  group: PartGroup;
  onBack: () => void;
}) => (
  <div className={getPartClassName("header")}>
    <button
      type="button"
      className={getPartClassName("back")}
      onClick={onBack}
      title="Back to component"
    >
      <ChevronLeft size={16} />
    </button>
    <div className={getPartClassName("headerIcon")}>
      {group.labelIcon ?? DefaultPartIcon}
    </div>
    <div className={getPartClassName("headerLabel")}>{group.label}</div>
  </div>
);

/**
 * When a part is entered with an array index — from clicking one button of many on the
 * canvas — open that array item so the user lands on the entry they clicked.
 */
const useOpenIndexedArrayItem = ({
  componentId,
  group,
  index,
  fields,
}: {
  componentId: string;
  group: PartGroup | undefined;
  index: number | undefined;
  fields: Partial<FieldsType>;
}) => {
  const appStore = useAppStoreApi();

  const arrayFieldName = useMemo(() => {
    if (!group || index === undefined) return null;

    return (
      group.fieldNames.find((name) => fields[name]?.type === "array") ?? null
    );
  }, [group, index, fields]);

  useEffect(() => {
    if (!arrayFieldName || index === undefined) return;

    const { state, dispatch, getCurrentData } = appStore.getState();
    const arrayFieldId = getArrayFieldId(componentId, arrayFieldName);
    const arrayState = state.ui.arrayState[arrayFieldId];

    // ArrayField renders straight from `items`, so an entry must exist for every value
    // before we write. Mirror its own derivation for the not-yet-recorded case rather
    // than writing an empty list, which would render the array as having no items.
    const items = arrayState?.items.length
      ? arrayState.items
      : Array.from<unknown>(getCurrentData().props?.[arrayFieldName] ?? []).map(
          (_, idx) => ({
            _originalIndex: idx,
            _currentIndex: idx,
            _arrayId: `${arrayFieldId}-${idx}`,
          })
        );

    // Reordering decouples an item's position from its stable id, so go through `items`
    // rather than assuming the positional default.
    const openId = items[index]?._arrayId;

    if (!openId || arrayState?.openId === openId) return;

    dispatch({
      type: "setUi",
      ui: {
        arrayState: {
          ...state.ui.arrayState,
          [arrayFieldId]: { items, openId },
        },
      },
    });
  }, [appStore, componentId, arrayFieldName, index]);
};

const FieldsInternal = ({ wrapFields = true }: { wrapFields?: boolean }) => {
  const overrides = useAppStore((s) => s.overrides);
  const componentResolving = useAppStore((s) => {
    const loadingCount = s.selectedItem
      ? s.componentState[s.selectedItem.props.id]?.loadingCount
      : s.componentState["root"]?.loadingCount;

    return (loadingCount ?? 0) > 0;
  });
  const itemSelector = useAppStore(useShallow((s) => s.state.ui.itemSelector));
  const id = useAppStore((s) => s.selectedItem?.props.id);
  const dispatch = useAppStore((s) => s.dispatch);
  const appStore = useAppStoreApi();
  useRegisterFieldsSlice(appStore, id);

  const fieldsLoading = useAppStore((s) => s.fields.loading);
  const fields = useAppStore((s) =>
    s.fields.id === id ? s.fields.fields : EMPTY_FIELDS
  );

  const parts = useAppStore((s) =>
    s.selectedItem
      ? s.config.components[s.selectedItem.type]?.parts
      : s.config.root?.parts
  );

  const layout = useMemo(
    () => buildPartLayout(fields as Record<string, Field>, parts),
    [fields, parts]
  );

  const selectedPart = useAppStore((s) => s.state.ui.selectedPart ?? null);

  // Self-heal: a part id left over from a component that declared the same part name,
  // or one whose fields have since been resolved away, falls back to component level.
  const { activeGroup, activeIndex } = useMemo(() => {
    if (!selectedPart) return { activeGroup: undefined, activeIndex: undefined };

    const { name, index } = parsePartId(selectedPart);

    return { activeGroup: layout.groups[name], activeIndex: index };
  }, [selectedPart, layout]);

  useOpenIndexedArrayItem({
    componentId: id ?? "root",
    group: activeGroup,
    index: activeIndex,
    fields,
  });

  const selectPart = useCallback(
    (name: string | null) => {
      dispatch({ type: "setUi", ui: { selectedPart: name } });
    },
    [dispatch]
  );

  const isLoading = fieldsLoading || componentResolving;

  const Wrapper = useMemo(() => overrides.fields || DefaultFields, [overrides]);

  return (
    <form
      className={getClassName({ wrapFields })}
      onSubmit={(e) => {
        e.preventDefault();
      }}
    >
      <Wrapper isLoading={isLoading} itemSelector={itemSelector}>
        {activeGroup ? (
          <>
            <PartHeader group={activeGroup} onBack={() => selectPart(null)} />
            {activeGroup.fieldNames.map((fieldName) => (
              <FieldsChildMemo key={fieldName} fieldName={fieldName} />
            ))}
          </>
        ) : (
          layout.entries.map((entry) =>
            entry.type === "field" ? (
              <FieldsChildMemo
                key={`field:${entry.fieldName}`}
                fieldName={entry.fieldName}
              />
            ) : (
              <PartRow
                key={`part:${entry.name}`}
                group={layout.groups[entry.name]}
                onSelect={selectPart}
              />
            )
          )
        )}
      </Wrapper>
      {isLoading && (
        <div className={getClassName("loadingOverlay")}>
          <div className={getClassName("loadingOverlayInner")}>
            <Loader size={16} />
          </div>
        </div>
      )}
    </form>
  );
};

export const Fields = memo(FieldsInternal);
