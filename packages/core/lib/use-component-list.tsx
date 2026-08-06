import { ReactNode, useMemo } from "react";
import { ComponentList } from "../components/ComponentList";
import { useAppStore } from "../store";
import { useMessage } from "./use-message";
import type { ComponentSearchEntry } from "./search-components";

/** Predicate deciding whether a component is offered in the drawer. */
export type ComponentFilter = (componentName: string) => boolean;

type DrawerCategory = {
  key: string;
  title: string;
  components: string[];
};

/**
 * Flatten the category state into the list the drawer actually renders:
 * categories in order, then an "Other" bucket for anything uncategorised.
 *
 * Returns `undefined` when no categories are configured, which is the signal to
 * fall back to rendering every component in one ungrouped list.
 */
const useDrawerCategories = (
  filter?: ComponentFilter
): DrawerCategory[] | undefined => {
  const config = useAppStore((s) => s.config);
  const uiComponentList = useAppStore((s) => s.state.ui.componentList);
  const otherLabel = useMessage("drawer-category-other");

  return useMemo(() => {
    if (Object.keys(uiComponentList).length === 0) {
      return undefined;
    }

    const matchedComponents: string[] = [];
    const categories: DrawerCategory[] = [];

    Object.entries(uiComponentList).forEach(([categoryKey, category]) => {
      if (!category.components) {
        return;
      }

      // A hidden category still claims its components, so they don't leak into
      // the "Other" bucket.
      category.components.forEach((componentName) => {
        matchedComponents.push(componentName as string);
      });

      if (category.visible === false) {
        return;
      }

      const components = filter
        ? (category.components as string[]).filter(filter)
        : (category.components as string[]);

      // Only drop a category for being empty when a filter emptied it —
      // an explicitly empty category still renders its header, as before.
      if (filter && components.length === 0) {
        return;
      }

      categories.push({
        key: categoryKey,
        // Prefer the config title (reactive) over the ui snapshot, so
        // updating `config.categories[x].title` shows new title immediately.
        title:
          config.categories?.[categoryKey]?.title ||
          category.title ||
          categoryKey,
        components,
      });
    });

    const remainingComponents = Object.keys(config.components).filter(
      (component) => matchedComponents.indexOf(component) === -1
    );

    if (
      remainingComponents.length > 0 &&
      !uiComponentList.other?.components &&
      uiComponentList.other?.visible !== false
    ) {
      const components = filter
        ? remainingComponents.filter(filter)
        : remainingComponents;

      if (components.length > 0) {
        categories.push({
          key: "other",
          title: uiComponentList.other?.title || otherLabel,
          components,
        });
      }
    }

    return categories;
  }, [config.categories, config.components, uiComponentList, otherLabel, filter]);
};

/**
 * Every component the drawer offers, flattened out of its category, for search.
 */
export const useComponentEntries = (
  filter?: ComponentFilter
): ComponentSearchEntry[] => {
  const config = useAppStore((s) => s.config);
  const categories = useDrawerCategories(filter);

  return useMemo(() => {
    const toEntry = (
      componentName: string,
      category?: DrawerCategory
    ): ComponentSearchEntry => {
      const componentConf = (config.components[componentName] || {}) as {
        label?: string;
        keywords?: string[];
      };

      return {
        name: componentName,
        label: componentConf.label ?? componentName,
        keywords: componentConf.keywords,
        categoryKey: category?.key,
        categoryTitle: category?.title,
      };
    };

    if (!categories) {
      const componentNames = Object.keys(config.components);

      return (filter ? componentNames.filter(filter) : componentNames).map(
        (componentName) => toEntry(componentName)
      );
    }

    return categories.flatMap((category) =>
      category.components.map((componentName) => toEntry(componentName, category))
    );
  }, [config.components, categories, filter]);
};

/**
 * The categorised drawer content. `undefined` when no categories are configured.
 */
export const useComponentList = (filter?: ComponentFilter) => {
  const config = useAppStore((s) => s.config);
  const categories = useDrawerCategories(filter);

  return useMemo((): ReactNode[] | undefined => {
    if (!categories) return undefined;

    return categories.map((category) => (
      <ComponentList id={category.key} key={category.key} title={category.title}>
        {category.components.map((componentName) => {
          const componentConf = config.components[componentName] || {};

          return (
            <ComponentList.Item
              key={componentName}
              label={(componentConf["label"] ?? componentName) as string}
              name={componentName}
            />
          );
        })}
      </ComponentList>
    ));
  }, [categories, config.components]);
};
