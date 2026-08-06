import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import {
  useComponentEntries,
  useComponentList,
} from "../../../../lib/use-component-list";
import { useAppStore } from "../../../../store";
import { ComponentList } from "../../../ComponentList";
import { usePropsContext } from "../..";
import {
  createComponentFilter,
  searchComponents,
} from "../../../../lib/search-components";
import { useMessage } from "../../../../lib/use-message";
import { getClassNameFactory } from "../../../../lib";
import styles from "./styles.module.css";

const getClassName = getClassNameFactory("BlocksPanel", styles);

/** Id for the transient search result list — kept unlikely to collide with a category key. */
const searchListId = "__search__";

export const Components = () => {
  const overrides = useAppStore((s) => s.overrides);
  const isDragging = useAppStore((s) => s.state.ui.isDragging);
  const { drawer } = usePropsContext();

  const include = drawer?.include;
  const exclude = drawer?.exclude;
  const filterFn = drawer?.filter;

  const filter = useMemo(
    () => createComponentFilter({ include, exclude, filter: filterFn }),
    // Keyed on the array contents so an inline `include={["a"]}` doesn't
    // rebuild the drawer on every render. A `filter` function must be memoized
    // by the consumer to be re-applied.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [include?.join("\u0000"), exclude?.join("\u0000"), filterFn]
  );

  const entries = useComponentEntries(filter);
  const componentList = useComponentList(filter);

  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Freeze results while a drag is in flight: unmounting a Drawer.Item mid-drag
  // pulls the draggable out from under dnd-kit.
  const [committedQuery, setCommittedQuery] = useState("");

  useEffect(() => {
    if (!isDragging) {
      setCommittedQuery(query);
    }
  }, [query, isDragging]);

  const results = useMemo(
    () => searchComponents(entries, committedQuery),
    [entries, committedQuery]
  );

  const searchEnabled = drawer?.search !== false;
  const isSearching = searchEnabled && committedQuery.trim().length > 0;

  const placeholderLabel = useMessage("drawer-search-placeholder");
  const clearLabel = useMessage("drawer-search-clear");
  const emptyLabel = useMessage("drawer-search-empty", {
    query: committedQuery,
  });
  const noComponentsLabel = useMessage("drawer-empty");
  const singularCountLabel = useMessage("drawer-search-result-singular", {
    count: results.length,
  });
  const pluralCountLabel = useMessage("drawer-search-result-plural", {
    count: results.length,
  });

  const Wrapper = useMemo(() => {
    // DEPRECATED
    if (overrides.components) {
      console.warn(
        "The `components` override has been deprecated and renamed to `drawer`"
      );
    }
    return overrides.components || overrides.drawer || "div";
  }, [overrides]);

  const renderBody = () => {
    if (isSearching) {
      if (results.length === 0) {
        return <div className={getClassName("empty")}>{emptyLabel}</div>;
      }

      return (
        <ComponentList id={searchListId}>
          {results.map((result) => (
            <ComponentList.Item
              key={result.name}
              name={result.name}
              label={result.label}
              subtitle={result.categoryTitle}
            />
          ))}
        </ComponentList>
      );
    }

    if (entries.length === 0) {
      return <div className={getClassName("empty")}>{noComponentsLabel}</div>;
    }

    if (componentList) {
      return componentList;
    }

    // No categories configured. Render one ungrouped list, building the items
    // ourselves only when a filter is in play.
    if (!filter) {
      return <ComponentList id="all" />;
    }

    return (
      <ComponentList id="all">
        {entries.map((entry) => (
          <ComponentList.Item
            key={entry.name}
            name={entry.name}
            label={entry.label}
          />
        ))}
      </ComponentList>
    );
  };

  return (
    <Wrapper>
      {searchEnabled && (
        <div className={getClassName("search")}>
          <span className={getClassName("searchIcon")} aria-hidden="true">
            <Search size={16} />
          </span>
          <input
            ref={inputRef}
            type="text"
            className={getClassName("searchInput")}
            value={query}
            placeholder={placeholderLabel}
            aria-label={placeholderLabel}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => setQuery(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape" && query) {
                e.preventDefault();
                e.stopPropagation();
                setQuery("");
              }
            }}
          />
          {query && (
            <button
              type="button"
              className={getClassName("searchClear")}
              title={clearLabel}
              aria-label={clearLabel}
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
            >
              <X size={14} />
            </button>
          )}
        </div>
      )}
      {searchEnabled && (
        <div className={getClassName("status")} role="status" aria-live="polite">
          {isSearching
            ? results.length === 1
              ? singularCountLabel
              : pluralCountLabel
            : ""}
        </div>
      )}
      {renderBody()}
    </Wrapper>
  );
};
