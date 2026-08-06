import styles from "./styles.module.css";
import getClassNameFactory from "../../lib/get-class-name-factory";
import { DragIcon } from "../DragIcon";
import {
  ReactElement,
  ReactNode,
  Ref,
  SyntheticEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { generateId } from "../../lib/generate-id";
import { useDragListener } from "../DragDropContext";
import { useSafeId } from "../../lib/use-safe-id";
import { useDraggable, useDroppable } from "@dnd-kit/react";
import { ChevronLeft, ChevronRight, Info } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverPortal,
  PopoverTrigger,
} from "@radix-ui/react-popover";
import { useMessage } from "../../lib/use-message";
import {
  normalizePreviewImages,
  type PreviewImageValue,
} from "../../lib/normalize-preview-images";

const getClassName = getClassNameFactory("Drawer", styles);
const getClassNameItem = getClassNameFactory("DrawerItem", styles);

const stopDragEvent = (e: SyntheticEvent) => {
  e.stopPropagation();
  e.preventDefault();
};

const DrawerItemPreview = ({
  name,
  label,
  previewImage,
}: {
  name: string;
  label?: string;
  previewImage: PreviewImageValue;
}) => {
  const images = useMemo(
    () => normalizePreviewImages(previewImage),
    [previewImage]
  );
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previewLabel = useMessage("drawer-item-preview", {
    name: label ?? name,
  });
  const previousLabel = useMessage("drawer-item-preview-previous");
  const nextLabel = useMessage("drawer-item-preview-next");
  const showCarousel = images.length > 1;
  const safeIndex =
    images.length === 0 ? 0 : Math.min(activeIndex, images.length - 1);
  const currentImage = images[safeIndex];
  const positionLabel = useMessage("drawer-item-preview-position", {
    current: String(safeIndex + 1),
    total: String(images.length),
  });

  const clearCloseTimeout = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
  };

  const handleOpen = () => {
    clearCloseTimeout();
    setOpen(true);
  };

  const handleClose = () => {
    clearCloseTimeout();
    closeTimeoutRef.current = setTimeout(() => setOpen(false), 120);
  };

  useEffect(() => () => clearCloseTimeout(), []);

  useEffect(() => {
    if (open) {
      setActiveIndex(0);
    }
  }, [open, images]);

  const goTo = (direction: -1 | 1) => {
    if (!showCarousel) return;
    setActiveIndex(
      (current) => (current + direction + images.length) % images.length
    );
  };

  if (!currentImage) {
    return null;
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={getClassNameItem("info")}
          title={previewLabel}
          aria-label={previewLabel}
          onPointerDown={stopDragEvent}
          onMouseDown={stopDragEvent}
          onClick={stopDragEvent}
          onMouseEnter={handleOpen}
          onMouseLeave={handleClose}
          onFocus={handleOpen}
          onBlur={handleClose}
        >
          <Info size={18} />
        </button>
      </PopoverTrigger>
      <PopoverPortal>
        <PopoverContent
          side="right"
          align="center"
          sideOffset={8}
          className={getClassNameItem("preview")}
          onOpenAutoFocus={(e) => e.preventDefault()}
          onCloseAutoFocus={(e) => e.preventDefault()}
          onMouseEnter={handleOpen}
          onMouseLeave={handleClose}
          onKeyDown={(e) => {
            if (!showCarousel) return;
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              goTo(-1);
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              goTo(1);
            }
          }}
        >
          <div className={getClassNameItem("previewFrame")}>
            <img
              src={currentImage}
              alt={
                showCarousel ? `${previewLabel} — ${positionLabel}` : previewLabel
              }
              className={getClassNameItem("previewImage")}
            />

            {showCarousel ? (
              <>
                <button
                  type="button"
                  className={`${getClassNameItem("previewNav")} ${
                    styles["DrawerItem-previewNav--previous"] ?? ""
                  }`}
                  title={previousLabel}
                  aria-label={previousLabel}
                  onPointerDown={stopDragEvent}
                  onMouseDown={stopDragEvent}
                  onClick={(e) => {
                    stopDragEvent(e);
                    goTo(-1);
                  }}
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  className={`${getClassNameItem("previewNav")} ${
                    styles["DrawerItem-previewNav--next"] ?? ""
                  }`}
                  title={nextLabel}
                  aria-label={nextLabel}
                  onPointerDown={stopDragEvent}
                  onMouseDown={stopDragEvent}
                  onClick={(e) => {
                    stopDragEvent(e);
                    goTo(1);
                  }}
                >
                  <ChevronRight size={18} />
                </button>
                <div
                  className={getClassNameItem("previewDots")}
                  aria-hidden="true"
                >
                  {images.map((_, index) => (
                    <span
                      key={index}
                      className={`${getClassNameItem("previewDot")}${
                        index === safeIndex
                          ? ` ${styles["DrawerItem-previewDot--active"] ?? ""}`
                          : ""
                      }`}
                    />
                  ))}
                </div>
              </>
            ) : null}
          </div>

          {showCarousel ? (
            <div className={getClassNameItem("previewMeta")} aria-live="polite">
              {positionLabel}
            </div>
          ) : null}
        </PopoverContent>
      </PopoverPortal>
    </Popover>
  );
};

export const DrawerItemInner = ({
  children,
  name,
  label,
  subtitle,
  dragRef,
  isDragDisabled,
  previewImage,
}: {
  children?: (props: { children: ReactNode; name: string }) => ReactElement;
  name: string;
  label?: string;
  subtitle?: string;
  dragRef?: Ref<any>;
  isDragDisabled?: boolean;
  previewImage?: PreviewImageValue;
}) => {
  const previewImages = useMemo(
    () => normalizePreviewImages(previewImage),
    [previewImage]
  );

  const CustomInner = useMemo(
    () =>
      children ||
      (({ children }: { children: ReactNode; name: string }) => (
        <div className={getClassNameItem("default")}>{children}</div>
      )),
    [children]
  );

  return (
    <div
      className={getClassNameItem({ disabled: isDragDisabled })}
      ref={dragRef}
      onMouseDown={(e) => e.preventDefault()}
      data-testid={dragRef ? `drawer-item:${name}` : ""}
      data-puck-drawer-item
    >
      <CustomInner name={name}>
        <div className={getClassNameItem("draggableWrapper")}>
          <div className={getClassNameItem("draggable")}>
            {subtitle ? (
              <div className={getClassNameItem("text")}>
                <div className={getClassNameItem("name")}>{label ?? name}</div>
                <div className={getClassNameItem("subtitle")}>{subtitle}</div>
              </div>
            ) : (
              <div className={getClassNameItem("name")}>{label ?? name}</div>
            )}
            <div className={getClassNameItem("actions")}>
              {previewImages.length > 0 ? (
                <DrawerItemPreview
                  name={name}
                  label={label}
                  previewImage={previewImage!}
                />
              ) : null}
              <div className={getClassNameItem("icon")}>
                <DragIcon />
              </div>
            </div>
          </div>
        </div>
      </CustomInner>
    </div>
  );
};

/**
 * Wrap `useDraggable`, remounting it when the `id` changes.
 *
 * Could be removed by remounting `useDraggable` upstream in dndkit on `id` changes.
 */
const DrawerItemDraggable = ({
  children,
  name,
  label,
  subtitle,
  id,
  isDragDisabled,
  previewImage,
}: {
  children?: (props: { children: ReactNode; name: string }) => ReactElement;
  name: string;
  label?: string;
  subtitle?: string;
  id: string;
  isDragDisabled?: boolean;
  previewImage?: PreviewImageValue;
}) => {
  const { ref } = useDraggable({
    id,
    data: { componentType: name },
    disabled: isDragDisabled,
    type: "drawer",
  });

  return (
    <div className={getClassName("draggable")}>
      <div className={getClassName("draggableBg")}>
        <DrawerItemInner
          name={name}
          label={label}
          subtitle={subtitle}
          previewImage={previewImage}
        >
          {children}
        </DrawerItemInner>
      </div>
      <div className={getClassName("draggableFg")}>
        <DrawerItemInner
          name={name}
          label={label}
          subtitle={subtitle}
          dragRef={ref}
          isDragDisabled={isDragDisabled}
          previewImage={previewImage}
        >
          {children}
        </DrawerItemInner>
      </div>
    </div>
  );
};

const DrawerItem = ({
  name,
  children,
  id,
  label,
  subtitle,
  index,
  isDragDisabled,
  previewImage,
}: {
  name: string;
  children?: (props: { children: ReactNode; name: string }) => ReactElement;
  id?: string;
  label?: string;
  /** Secondary line under the label, e.g. the category a search result came from. */
  subtitle?: string;
  index?: number; // TODO deprecate
  isDragDisabled?: boolean;
  previewImage?: PreviewImageValue;
}) => {
  const resolvedId = id || name;
  const [dynamicId, setDynamicId] = useState(generateId(resolvedId));

  if (typeof index !== "undefined") {
    console.error(
      "Warning: The `index` prop on Drawer.Item is deprecated and no longer required."
    );
  }

  useDragListener(
    "dragend",
    () => {
      setDynamicId(generateId(resolvedId));
    },
    [resolvedId]
  );

  return (
    <div key={dynamicId}>
      <DrawerItemDraggable
        name={name}
        label={label}
        subtitle={subtitle}
        id={dynamicId}
        isDragDisabled={isDragDisabled}
        previewImage={previewImage}
      >
        {children}
      </DrawerItemDraggable>
    </div>
  );
};

export const Drawer = ({
  children,
  droppableId,
  direction,
}: {
  children: ReactNode;
  droppableId?: string; // TODO deprecate
  direction?: "vertical" | "horizontal"; // TODO deprecate
}) => {
  if (droppableId) {
    console.error(
      "Warning: The `droppableId` prop on Drawer is deprecated and no longer required."
    );
  }

  if (direction) {
    console.error(
      "Warning: The `direction` prop on Drawer is deprecated and no longer required to achieve multi-directional dragging."
    );
  }

  const id = useSafeId();

  const { ref } = useDroppable({
    id,
    type: "void",
    collisionPriority: 0, // Never collide with this, but we use it so NestedDroppablePlugin respects the Drawer
  });

  return (
    <div
      className={getClassName()}
      ref={ref}
      data-puck-dnd={id}
      data-puck-drawer
      data-puck-dnd-void
    >
      {children}
    </div>
  );
};

Drawer.Item = DrawerItem;
