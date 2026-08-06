/**
 * Search and filtering for the Blocks drawer.
 *
 * Pure functions with no React or store dependency, so they can be unit tested
 * and reused by custom drawer overrides.
 */

/** A component as it appears in the drawer, flattened out of its category. */
export type ComponentSearchEntry = {
  /** Registered component name, i.e. the key in `config.components`. */
  name: string;
  /** `config.components[name].label`, falling back to `name`. */
  label: string;
  categoryKey?: string;
  categoryTitle?: string;
  /** `config.components[name].keywords` — extra terms to match on. */
  keywords?: string[];
};

export type ComponentSearchResult = ComponentSearchEntry & {
  score: number;
};

/**
 * Restricts which components a given editor offers in its drawer. Applied to the
 * drawer only — every component stays in `config.components` so already-published
 * pages using a hidden component still render and edit correctly.
 */
export type ComponentFilterConfig = {
  /** Allowlist. When set, only these components are offered. */
  include?: string[];
  /** Denylist, applied after `include`. */
  exclude?: string[];
  /** Arbitrary predicate, applied last. */
  filter?: (componentName: string) => boolean;
};

const CAMEL_BOUNDARY = /([a-z0-9])([A-Z])/g;

/**
 * Split a string into lowercase search tokens, breaking on camelCase boundaries
 * as well as separators, so `GiveawayShareReferralSection` becomes
 * `["giveaway", "share", "referral", "section"]`.
 */
export const tokenize = (value?: string | null): string[] => {
  if (!value) return [];

  return value
    .replace(CAMEL_BOUNDARY, "$1 $2")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
};

type IndexedEntry = {
  entry: ComponentSearchEntry;
  labelTokens: string[];
  labelText: string;
  labelSquashed: string;
  nameSquashed: string;
  keywordText: string;
  categoryText: string;
};

const index = (entry: ComponentSearchEntry): IndexedEntry => {
  const labelTokens = tokenize(entry.label);
  const nameTokens = tokenize(entry.name);
  const keywordTokens = (entry.keywords ?? []).flatMap(tokenize);

  return {
    entry,
    labelTokens,
    labelText: labelTokens.join(" "),
    labelSquashed: labelTokens.join(""),
    nameSquashed: nameTokens.join(""),
    keywordText: keywordTokens.join(" "),
    categoryText: [
      ...tokenize(entry.categoryTitle),
      ...tokenize(entry.categoryKey),
    ].join(" "),
  };
};

/**
 * Score one query token against one component. Returns 0 when the token doesn't
 * match at all, which excludes the component from the results entirely.
 */
const scoreToken = (indexed: IndexedEntry, token: string): number => {
  if (indexed.labelText === token) return 60;
  if (indexed.labelTokens.some((t) => t === token)) return 50;
  if (indexed.labelTokens.some((t) => t.startsWith(token))) return 40;
  if (indexed.labelSquashed.includes(token)) return 30;
  if (indexed.nameSquashed.includes(token)) return 24;
  if (indexed.keywordText.includes(token)) return 16;
  if (indexed.categoryText.includes(token)) return 8;

  return 0;
};

/**
 * Rank components against a query. Every query token must match somewhere, so
 * "referral share" and "share referral" both find `GiveawayShareReferralSection`
 * but "referral checkout" finds nothing.
 */
export const searchComponents = (
  entries: ComponentSearchEntry[],
  query: string
): ComponentSearchResult[] => {
  const tokens = tokenize(query);

  if (tokens.length === 0) return [];

  const squashedQuery = tokens.join("");

  const results: ComponentSearchResult[] = [];

  entries.forEach((entry) => {
    const indexed = index(entry);

    let score = 0;

    for (const token of tokens) {
      const tokenScore = scoreToken(indexed, token);

      if (tokenScore === 0) return;

      score += tokenScore;
    }

    if (indexed.labelSquashed === squashedQuery) {
      score += 100;
    } else if (indexed.labelSquashed.startsWith(squashedQuery)) {
      score += 50;
    }

    results.push({ ...entry, score });
  });

  return results.sort(
    (a, b) => b.score - a.score || a.label.localeCompare(b.label)
  );
};

/**
 * Build a predicate deciding whether a component is offered in the drawer.
 * Returns `undefined` when no restriction applies, so callers can skip the work.
 */
export const createComponentFilter = (
  config?: ComponentFilterConfig
): ((componentName: string) => boolean) | undefined => {
  if (!config) return undefined;

  const { include, exclude, filter } = config;

  if (!include && !exclude && !filter) return undefined;

  const includeSet = include ? new Set(include) : null;
  const excludeSet = exclude ? new Set(exclude) : null;

  return (componentName: string) => {
    if (includeSet && !includeSet.has(componentName)) return false;
    if (excludeSet && excludeSet.has(componentName)) return false;
    if (filter && !filter(componentName)) return false;

    return true;
  };
};
