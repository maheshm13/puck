import {
  ComponentSearchEntry,
  createComponentFilter,
  searchComponents,
  tokenize,
} from "../search-components";

const entry = (
  name: string,
  overrides: Partial<ComponentSearchEntry> = {}
): ComponentSearchEntry => ({
  name,
  label: name,
  ...overrides,
});

const names = (results: { name: string }[]) => results.map((r) => r.name);

describe("tokenize", () => {
  it("splits camelCase", () => {
    expect(tokenize("GiveawayShareReferralSection")).toEqual([
      "giveaway",
      "share",
      "referral",
      "section",
    ]);
  });

  it("splits separators and digits stay attached", () => {
    expect(tokenize("home_v2-hero 3")).toEqual(["home", "v2", "hero", "3"]);
  });

  it("returns nothing for empty input", () => {
    expect(tokenize("")).toEqual([]);
    expect(tokenize(undefined)).toEqual([]);
  });
});

describe("searchComponents", () => {
  const entries = [
    entry("Hero", { label: "Hero", categoryTitle: "Home v1" }),
    entry("GiveawayShareReferralSection", {
      label: "Giveaway Share Referral Section",
      categoryTitle: "Referral",
    }),
    entry("ReferralBanner", {
      label: "Referral Banner",
      categoryTitle: "Referral",
    }),
    entry("AboveTheFold", {
      label: "Above The Fold",
      categoryTitle: "Landing",
      keywords: ["hero", "banner"],
    }),
  ];

  it("returns nothing for an empty query", () => {
    expect(searchComponents(entries, "   ")).toEqual([]);
  });

  it("finds a long component by one of its words", () => {
    expect(names(searchComponents(entries, "giveaway"))).toEqual([
      "GiveawayShareReferralSection",
    ]);
  });

  it("matches all tokens regardless of order", () => {
    expect(names(searchComponents(entries, "referral share"))).toEqual([
      "GiveawayShareReferralSection",
    ]);
  });

  it("excludes components missing any token", () => {
    expect(searchComponents(entries, "referral checkout")).toEqual([]);
  });

  it("ranks an exact label above a partial match", () => {
    expect(names(searchComponents(entries, "hero"))).toEqual([
      "Hero",
      "AboveTheFold",
    ]);
  });

  it("matches keywords when the label does not contain the term", () => {
    expect(names(searchComponents(entries, "banner"))).toEqual([
      "ReferralBanner",
      "AboveTheFold",
    ]);
  });

  it("matches the category title", () => {
    expect(names(searchComponents(entries, "landing"))).toEqual([
      "AboveTheFold",
    ]);
  });

  it("matches a name typed without word breaks", () => {
    expect(names(searchComponents(entries, "sharereferral"))).toEqual([
      "GiveawayShareReferralSection",
    ]);
  });

  it("is case and punctuation insensitive", () => {
    expect(names(searchComponents(entries, "  REFERRAL-banner "))).toEqual([
      "ReferralBanner",
    ]);
  });
});

describe("createComponentFilter", () => {
  it("returns undefined when nothing is restricted", () => {
    expect(createComponentFilter()).toBeUndefined();
    expect(createComponentFilter({})).toBeUndefined();
  });

  it("allowlists with include", () => {
    const filter = createComponentFilter({ include: ["Hero"] })!;

    expect(filter("Hero")).toBe(true);
    expect(filter("Footer")).toBe(false);
  });

  it("denylists with exclude", () => {
    const filter = createComponentFilter({ exclude: ["Hero"] })!;

    expect(filter("Hero")).toBe(false);
    expect(filter("Footer")).toBe(true);
  });

  it("applies exclude after include", () => {
    const filter = createComponentFilter({
      include: ["Hero", "Footer"],
      exclude: ["Footer"],
    })!;

    expect(filter("Hero")).toBe(true);
    expect(filter("Footer")).toBe(false);
  });

  it("applies a custom predicate last", () => {
    const filter = createComponentFilter({
      include: ["BlogHero", "BlogList", "Hero"],
      filter: (name) => name.startsWith("Blog"),
    })!;

    expect(filter("BlogHero")).toBe(true);
    expect(filter("Hero")).toBe(false);
  });
});
