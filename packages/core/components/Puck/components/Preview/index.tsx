import { DropZoneEditPure, DropZonePure } from "../../../DropZone";
import { rootDroppableId } from "../../../../lib/root-droppable-id";
import { RefObject, useEffect, useRef, useMemo, memo } from "react";
import { useAppStore, useAppStoreApi } from "../../../../store";
import AutoFrame, { autoFrameContext } from "../../../AutoFrame";
import styles from "./styles.module.css";
import { getClassNameFactory } from "../../../../lib";
import { DefaultRootRenderProps } from "../../../../types";
import { Render } from "../../../Render";
import { BubbledPointerEvent } from "../../../../lib/bubble-pointer-event";
import { useSlots } from "../../../../lib/use-slots";
import { useRichtextProps } from "../../../RichTextEditor/lib/use-richtext-props";
import {
  COMPONENT_ATTR,
  editorPart,
  findPartId,
  lastClickedPart,
} from "../../../../lib/parts";
import { getSelectorForId } from "../../../../lib/get-selector-for-id";

const getClassName = getClassNameFactory("PuckPreview", styles);

type PageProps = DefaultRootRenderProps;

const useBubbleIframeEvents = (ref: RefObject<HTMLIFrameElement | null>) => {
  const status = useAppStore((s) => s.status);

  useEffect(() => {
    if (ref.current && status === "READY") {
      const iframe = ref.current;

      const handlePointerMove = (event: PointerEvent) => {
        const evt = new BubbledPointerEvent("pointermove", {
          ...event,
          bubbles: true,
          cancelable: false,
          clientX: event.clientX,
          clientY: event.clientY,
          pointerId: event.pointerId,
          pointerType: event.pointerType,
          isPrimary: event.isPrimary,
          originalTarget: event.target,
        });

        iframe.dispatchEvent(evt as any);
      };

      const register = () => {
        unregister();

        // Add event listeners
        iframe.contentDocument?.addEventListener(
          "pointermove",
          handlePointerMove,
          {
            capture: true,
          }
        );
      };

      const unregister = () => {
        // Clean up event listeners
        iframe.contentDocument?.removeEventListener(
          "pointermove",
          handlePointerMove
        );
      };

      register();

      return () => {
        unregister();
      };
    }
  }, [status]);
};

/**
 * Resolves which part of a component was clicked on the canvas.
 *
 * This has to live on the canvas *document*, in the capture phase. React attaches its
 * own listeners to the root container and simulates capture/bubble from there, so an
 * inline-editable field calling `stopPropagation()` inside `onClickCapture` halts the
 * native event at the root container — before it can reach any listener on the component
 * itself. The document sits above the root container, so it is the only position that
 * reliably sees every canvas click.
 *
 * Resolving from `closest()` also means the innermost component always wins, so clicking
 * a component nested in a slot selects that component rather than a part of its parent.
 */
const useCanvasPartSelection = (ref: RefObject<HTMLIFrameElement | null>) => {
  const status = useAppStore((s) => s.status);
  const iframeEnabled = useAppStore((s) => s.iframe.enabled);
  const dispatch = useAppStore((s) => s.dispatch);
  const appStore = useAppStoreApi();

  useEffect(() => {
    if (status !== "READY") return;

    const doc = iframeEnabled
      ? ref.current?.contentDocument
      : ref.current?.ownerDocument;

    if (!doc) return;

    const onClickCapture = (e: Event) => {
      const { state } = appStore.getState();

      lastClickedPart.current = null;

      // Parts are an editing affordance, and a drag never produces a click
      if (state.ui.previewMode !== "edit" || state.ui.isDragging) return;

      const target = e.target as Element | null;
      const componentEl = target?.closest?.(`[${COMPONENT_ATTR}]`);

      if (!target || !componentEl) return;

      const componentId = componentEl.getAttribute(COMPONENT_ATTR);
      const partId = findPartId(target, componentEl);

      lastClickedPart.current = partId;

      // Select the component and the part together. Setting the part on its own would
      // let the reducer treat it as stale when the component selection then changes.
      dispatch({
        type: "setUi",
        ui: {
          itemSelector: componentId
            ? getSelectorForId(state, componentId)
            : state.ui.itemSelector,
          selectedPart: partId,
        },
      });
    };

    doc.addEventListener("click", onClickCapture, true);

    return () => doc.removeEventListener("click", onClickCapture, true);
  }, [status, iframeEnabled, dispatch, appStore]);
};

const usePreviewModeAttribute = (ref: RefObject<HTMLIFrameElement | null>) => {
  const previewMode = useAppStore((s) => s.state.ui.previewMode);
  const status = useAppStore((s) => s.status);
  const iframeEnabled = useAppStore((s) => s.iframe.enabled);

  // Expose the current preview mode on the canvas entry so CSS can hide
  // editor-only styles (e.g. overlay portal outlines) while interactive.
  useEffect(() => {
    const entry = iframeEnabled
      ? ref.current?.contentDocument?.querySelector("[data-puck-entry]")
      : ref.current;

    entry?.setAttribute("data-puck-preview-mode", previewMode);
  }, [previewMode, status, iframeEnabled]);
};

const Page = memo(({ config, ...pageProps }: { config: any } & PageProps) => {
  const propsWithSlots = useSlots(
    config,
    { type: "root", props: pageProps },
    DropZoneEditPure
  );

  const richtextProps = useRichtextProps(config.root?.fields ?? {}, pageProps);

  return config.root?.render ? (
    config.root?.render({
      id: "puck-root",
      ...propsWithSlots,
      ...richtextProps,
    })
  ) : (
    <>{propsWithSlots.children}</>
  );
});

Page.displayName = "Page";

export const Preview = ({ id = "puck-preview" }: { id?: string }) => {
  const dispatch = useAppStore((s) => s.dispatch);
  const root = useAppStore((s) => s.state.data.root);
  const config = useAppStore((s) => s.config);
  const setStatus = useAppStore((s) => s.setStatus);
  const iframe = useAppStore((s) => s.iframe);
  const overrides = useAppStore((s) => s.overrides);
  const metadata = useAppStore((s) => s.metadata);
  const renderData = useAppStore((s) =>
    s.state.ui.previewMode === "edit" ? null : s.state.data
  );

  const Frame = useMemo(() => overrides.iframe, [overrides]);

  // DEPRECATED
  const rootProps = root.props || root;

  const ref = useRef<HTMLIFrameElement>(null);

  useBubbleIframeEvents(ref);
  useCanvasPartSelection(ref);
  usePreviewModeAttribute(ref);

  const inner = !renderData ? (
    <Page
      {...rootProps}
      config={config}
      puck={{
        renderDropZone: DropZonePure,
        isEditing: true,
        dragRef: null,
        metadata,
        part: editorPart,
      }}
      editMode={true} // DEPRECATED
    >
      <DropZonePure zone={rootDroppableId} />
    </Page>
  ) : (
    <Render data={renderData} config={config} metadata={metadata} />
  );

  useEffect(() => {
    if (!iframe.enabled) {
      setStatus("READY");
    }
  }, [iframe.enabled]);

  return (
    <div
      className={getClassName()}
      id={id}
      data-puck-preview
      onClick={(e) => {
        const el = e.target as Element;

        if (
          !el.hasAttribute("data-puck-component") &&
          !el.hasAttribute("data-puck-dropzone")
        ) {
          dispatch({ type: "setUi", ui: { itemSelector: null } });
        }
      }}
    >
      {iframe.enabled ? (
        <AutoFrame
          id="preview-frame"
          className={getClassName("frame")}
          data-rfd-iframe
          syncHostStyles={iframe.syncHostStyles}
          onReady={() => {
            setStatus("READY");
          }}
          onNotReady={() => {
            setStatus("MOUNTED");
          }}
          frameRef={ref}
        >
          <autoFrameContext.Consumer>
            {({ document }) => {
              if (Frame) {
                return <Frame document={document}>{inner}</Frame>;
              }

              return inner;
            }}
          </autoFrameContext.Consumer>
        </AutoFrame>
      ) : (
        <div
          id="preview-frame"
          className={getClassName("frame")}
          ref={ref}
          data-puck-entry
        >
          {inner}
        </div>
      )}
    </div>
  );
};
