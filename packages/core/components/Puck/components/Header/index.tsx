import { memo, useCallback, useMemo, useState } from "react";
import { useAppStore, useAppStoreApi } from "../../../../store";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Globe,
  PanelLeft,
  PanelRight,
} from "lucide-react";
import { Heading } from "../../../Heading";
import { IconButton } from "../../../IconButton/IconButton";
import { MenuBar } from "../../../MenuBar";
import { Button } from "../../../Button";
import { Config, Overrides, UserGenerics } from "../../../../types";
import { DefaultOverride } from "../../../DefaultOverride";
import { usePropsContext } from "../..";
import { getClassNameFactory } from "../../../../lib";
import { useMessage } from "../../../../lib/use-message";
import styles from "./styles.module.css";

const getClassName = getClassNameFactory("PuckHeader", styles);

const HeaderInner = <
  UserConfig extends Config = Config,
  G extends UserGenerics<UserConfig> = UserGenerics<UserConfig>
>({
  hidePlugins,
}: {
  hidePlugins: boolean;
}) => {
  const {
    onPublish,
    renderHeader,
    renderHeaderActions,
    headerTitle,
    headerPath,
    iframe: _iframe,
  } = usePropsContext();

  const dispatch = useAppStore((s) => s.dispatch);
  const appStore = useAppStoreApi();

  // DEPRECATED
  const defaultHeaderRender = useMemo((): Overrides["header"] => {
    if (renderHeader) {
      console.warn(
        "`renderHeader` is deprecated. Please use `overrides.header` and the `usePuck` hook instead"
      );

      const RenderHeader = ({ actions, ...props }: any) => {
        const Comp = renderHeader!;

        const appState = useAppStore((s) => s.state);

        return (
          <Comp {...props} dispatch={dispatch} state={appState}>
            {actions}
          </Comp>
        );
      };

      return RenderHeader;
    }

    return DefaultOverride;
  }, [renderHeader]);

  // DEPRECATED
  const defaultHeaderActionsRender = useMemo((): Overrides["headerActions"] => {
    if (renderHeaderActions) {
      console.warn(
        "`renderHeaderActions` is deprecated. Please use `overrides.headerActions` and the `usePuck` hook instead."
      );

      const RenderHeader = (props: any) => {
        const Comp = renderHeaderActions!;

        const appState = useAppStore((s) => s.state);

        return <Comp {...props} dispatch={dispatch} state={appState}></Comp>;
      };

      return RenderHeader;
    }

    return DefaultOverride;
  }, [renderHeaderActions]);

  const CustomHeader = useAppStore(
    (s) => s.overrides.header || defaultHeaderRender
  );

  const CustomHeaderActions = useAppStore(
    (s) => s.overrides.headerActions || defaultHeaderActionsRender
  );

  const [menuOpen, setMenuOpen] = useState(false);

  const rootTitle = useAppStore((s) => {
    const rootData = s.state.indexes.nodes["root"]?.data as G["UserRootProps"];

    return rootData.props.title ?? "";
  });

  const leftSideBarVisible = useAppStore((s) => s.state.ui.leftSideBarVisible);
  const rightSideBarVisible = useAppStore(
    (s) => s.state.ui.rightSideBarVisible
  );
  const pluginRailVisible = useAppStore(
    (s) => s.state.ui.pluginRailVisible !== false
  );

  // PanelLeft / PanelRight: content sidebars only (not the plugin icon rail).
  const toggleSidebars = useCallback(
    (sidebar: "left" | "right") => {
      const widerViewport = window.matchMedia("(min-width: 638px)").matches;
      const oppositeSideBar =
        sidebar === "left" ? "rightSideBarVisible" : "leftSideBarVisible";

      const sideBarVisible =
        sidebar === "left" ? leftSideBarVisible : rightSideBarVisible;

      dispatch({
        type: "setUi",
        ui: {
          [`${sidebar}SideBarVisible`]: !sideBarVisible,
          ...(!widerViewport ? { [oppositeSideBar]: false } : {}),
        },
      });
    },
    [dispatch, leftSideBarVisible, rightSideBarVisible]
  );

  // Arrow: hide/show only the Blocks / Outline / Audit icon rail.
  // Content panel (layout/components list) is controlled by PanelLeft above.
  const togglePluginRail = () => {
    dispatch({
      type: "setUi",
      ui: {
        pluginRailVisible: !pluginRailVisible,
      },
    });
  };

  const publishLabel = useMessage("header-publish");
  const pageLabel = useMessage("label-page");
  const toggleLeftLabel = useMessage("header-toggle-leftsidebar");
  const toggleRightLabel = useMessage("header-toggle-rightsidebar");
  const toggleMenuLabel = useMessage("header-toggle-menubar");
  const collapseBlocksLabel = useMessage("nav-collapse-leftsidebar");
  const expandBlocksLabel = useMessage("nav-expand-leftsidebar");
  const pluginRailToggleLabel = pluginRailVisible
    ? collapseBlocksLabel
    : expandBlocksLabel;

  return (
    <CustomHeader
      actions={
        <>
          <CustomHeaderActions>
            <Button
              onClick={() => {
                const data = appStore.getState().state.data;
                console.log("Puck publish data structure:", data);
                onPublish && onPublish(data as G["UserData"]);
              }}
              icon={<Globe size="14px" />}
            >
              {publishLabel}
            </Button>
          </CustomHeaderActions>
        </>
      }
    >
      <header
        className={getClassName({
          leftSideBarVisible,
          rightSideBarVisible,
          hidePlugins,
          pluginRailCollapsed: !hidePlugins && !pluginRailVisible,
        })}
      >
        {!hidePlugins && (
          <button
            type="button"
            className={getClassName("blocksPanelToggle")}
            title={pluginRailToggleLabel}
            aria-label={pluginRailToggleLabel}
            aria-expanded={pluginRailVisible}
            onClick={togglePluginRail}
          >
            {pluginRailVisible ? (
              <ChevronLeft size={16} />
            ) : (
              <ChevronRight size={16} />
            )}
          </button>
        )}
        <div className={getClassName("inner")}>
          <div className={getClassName("toggle")}>
            <div className={getClassName("leftSideBarToggle")}>
              <IconButton
                type="button"
                onClick={() => {
                  toggleSidebars("left");
                }}
                title={toggleLeftLabel}
              >
                <PanelLeft focusable="false" />
              </IconButton>
            </div>
            <div className={getClassName("rightSideBarToggle")}>
              <IconButton
                type="button"
                onClick={() => {
                  toggleSidebars("right");
                }}
                title={toggleRightLabel}
              >
                <PanelRight focusable="false" />
              </IconButton>
            </div>
          </div>
          <div className={getClassName("title")}>
            <Heading rank="2" size="xs">
              {headerTitle || rootTitle || pageLabel}
              {headerPath && (
                <>
                  {" "}
                  <code className={getClassName("path")}>{headerPath}</code>
                </>
              )}
            </Heading>
          </div>
          <div className={getClassName("tools")}>
            <div className={getClassName("menuButton")}>
              <IconButton
                type="button"
                onClick={() => {
                  return setMenuOpen(!menuOpen);
                }}
                title={toggleMenuLabel}
              >
                {menuOpen ? (
                  <ChevronUp focusable="false" />
                ) : (
                  <ChevronDown focusable="false" />
                )}
              </IconButton>
            </div>
            <MenuBar<G["UserData"]>
              dispatch={dispatch}
              onPublish={onPublish}
              menuOpen={menuOpen}
              renderHeaderActions={() => (
                <CustomHeaderActions>
                  <Button
                    onClick={() => {
                      const data = appStore.getState().state
                        .data as G["UserData"];
                      console.log("Puck publish data structure:", data);
                      onPublish && onPublish(data);
                    }}
                    icon={<Globe size="14px" />}
                  >
                    {publishLabel}
                  </Button>
                </CustomHeaderActions>
              )}
              setMenuOpen={setMenuOpen}
            />
          </div>
        </div>
      </header>
    </CustomHeader>
  );
};

export const Header = memo(HeaderInner);
