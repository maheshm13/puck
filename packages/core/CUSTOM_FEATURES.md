# Custom Features (Fork)

Extras added on top of `@puckeditor/core` **0.22.2**. Use these when integrating this package into your app.

---

## 1. Component preview image (`previewImage`)

Show an info icon next to a block in the **Blocks** drawer. Hovering the icon opens a preview (portaled so it is not clipped by the sidebar).

Supports **one image** (legacy string) or **multiple images** (string array). With more than one image, the popover becomes a small carousel with arrow controls.

### Where to pass it

On each **component config** object in `config.components`:

```ts
import type { Config } from "appscrip-page-builder-core";

const config: Config = {
  components: {
    Hero: {
      label: "Hero",
      // Single image (still fully supported)
      previewImage: "https://your-cdn.com/previews/hero.png",
      // Or multiple images (carousel + arrows):
      // previewImage: [
      //   "https://your-cdn.com/previews/hero-1.png",
      //   "https://your-cdn.com/previews/hero-2.png",
      // ],
      fields: {
        /* ... */
      },
      defaultProps: {
        /* ... */
      },
      render: (props) => {
        /* ... */
      },
    },
  },
};
```

### Behavior

| Condition | Result |
| --- | --- |
| `previewImage` string | Info icon; hover shows that image (no arrows) |
| `previewImage` string[] with 1 URL | Same as a single string |
| `previewImage` string[] with 2+ URLs | Carousel; left/right arrows (+ dots / “1 of N”) |
| `previewImage` omitted / empty | No info icon |

### Type

```ts
// ComponentConfig
previewImage?: string | string[]; // image URL(s)
```

### Tips

- Prefer stable CDN / storage URLs.
- The preview popover uses a **fixed frame** (~360×200). Short/wide images (headers) are letterboxed instead of collapsing to a thin bar; tall images scale down to fit.
- For best results, use screenshots around that aspect ratio, but any size is fine.
- Existing apps that pass a single string do **not** need changes.

---

## 1b. Blocks drawer search and per-editor filtering

A search box sits above the component list in the **Blocks** panel. Typing switches the panel from category accordions to a ranked flat result list, each result labelled with the category it came from. Clearing the query restores the categories with the editor's expand / collapse state untouched.

### What a query matches

Queries are case-insensitive, split on camelCase, and **every** word must match, so `referral share` and `share referral` both find `GiveawayShareReferralSection` while `referral checkout` finds nothing.

| Matched against | Rank |
| --- | --- |
| `label` | Highest — exact, then whole word, then prefix, then partial |
| Registered component name | Below the label |
| `keywords` | Below the name |
| Category title | Lowest — type a category name to list its blocks |

### `keywords`

Add synonyms the label doesn't carry, so editors find a block by the word they actually use:

```ts
const config: Config = {
  components: {
    Hero: {
      label: "Hero",
      keywords: ["banner", "above the fold", "masthead", "cta"],
      fields: {
        /* ... */
      },
      render: (props) => {
        /* ... */
      },
    },
  },
};
```

### Per-editor filtering (`drawer`)

One merged config often powers several editors. The `drawer` prop narrows what a given editor **offers** without touching `config.components`, so a page that already contains a hidden block still renders and edits normally.

```tsx
<Puck
  config={mergedConfig}
  data={data}
  drawer={{
    include: ["BlogHero", "BlogList", "AuthorCard"],
    exclude: ["LegacyBanner"],
    filter: (name) => !name.startsWith("Internal"),
    search: true,
  }}
/>
```

| Option | Behavior |
| --- | --- |
| `include` | Allowlist. Only these components are offered |
| `exclude` | Denylist, applied after `include` |
| `filter` | Predicate, applied last. Memoize it — an inline arrow re-applies on every render |
| `search` | Set `false` to hide the search box. Default `true` |

A category left empty by the filter is hidden, and search only searches what the filter allows.

### Notes

- Filtering the drawer is **not** the same as the `insert` permission: a filtered-out block isn't listed at all, while a block without `insert` is listed but not draggable.
- Never narrow `config.components` to achieve this — the canvas and `Render` resolve block types from the same config, so a removed type breaks existing pages.
- Results are frozen while a drag is in flight, so unmounting a drawer item can't pull the draggable out from under dnd-kit.
- Search strings go through the dictionary (`drawer-search-*`, `drawer-empty`) and can be translated.

### Types

```ts
// ComponentConfig
keywords?: string[];

// PuckProps
drawer?: {
  search?: boolean; // default true
  include?: string[];
  exclude?: string[];
  filter?: (componentName: string) => boolean;
};
```

---

## 2. Collapse plugin icon rail (header arrow)

A small arrow in the **header** (over the Blocks / Outline / Audit strip) toggles **only the narrow plugin icon rail**.

The wider **content panel** (LAYOUT / component list / outline / audit content) is separate — use the header **PanelLeft** icon for that.

### UI behavior

| Action | Effect |
| --- | --- |
| Click header arrow (rail open) | Sets `pluginRailVisible: false` — icon rail hides; content panel stays |
| Click header arrow (rail closed) | Sets `pluginRailVisible: true` — icon rail shows again |
| Header **PanelLeft** | Toggles `leftSideBarVisible` (content panel only) |

When the rail is hidden, a slim expand chevron stays so you can bring it back. `--puck-pluginbar-width: 0` while collapsed.

### State

```ts
// AppState.ui
pluginRailVisible?: boolean; // icon rail — toggled by the header arrow (default true)
leftSideBarVisible: boolean; // content panel — toggled by PanelLeft
```

Optional initial UI:

```tsx
<Puck
  config={config}
  data={data}
  ui={{
    pluginRailVisible: true,
    leftSideBarVisible: true,
  }}
/>
```

### Dictionary keys (optional overrides)

| Key | Default label |
| --- | --- |
| `nav-collapse-leftsidebar` | Hide plugin rail |
| `nav-expand-leftsidebar` | Show plugin rail |

---

## 3. Typography field (`type: "typography"`)

One field with **Web / Tablet / Mobile** tabs. Each breakpoint has its own **color**, **font size**, **font weight**, and **text decoration**.

### Where to pass it

```js
titleStyle: {
  type: "typography",
  label: "Title style",
  // optional per-field overrides:
  // fontSizeMin: 1,
  // fontSizeMax: 90,
}
```

### Value shape

```js
{
  web: {
    color: "#111827",
    fontSize: "48px",
    fontWeight: "700",
    textDecoration: "none",
    textAlign: "left",
    textTransform: "none",
  },
  tablet: {
    color: "#111827",
    fontSize: "36px",
    fontWeight: "700",
    textDecoration: "none",
    textAlign: "left",
    textTransform: "none",
  },
  mobile: {
    color: "#111827",
    fontSize: "28px",
    fontWeight: "700",
    textDecoration: "none",
    textAlign: "left",
    textTransform: "none",
  },
}
```

Legacy flat values (`{ color, fontSize, ... }`) still load in the editor and are treated as the **web** baseline.

### Apply in render

**In the editor**, CSS media queries do **not** follow Puck’s viewport switcher (the canvas is scaled). Use `useTypographyStyle` so mobile/tablet preview matches the device tabs:

```jsx
import { useTypographyStyle } from "@puckeditor/core";

render: ({ title, titleStyle }) => {
  const style = useTypographyStyle(titleStyle);
  return <h1 style={style}>{title}</h1>;
}
```

Or pass the viewport width manually:

```jsx
import { typographyToStyle } from "@puckeditor/core";

style={typographyToStyle(titleStyle, viewportWidth)}
// width mapping: <768 mobile, <1024 tablet, else web
```

For published pages you can still use `typographyToCssVars` + real CSS media queries if you prefer.
### Controls (per breakpoint)

| Key | UI |
| --- | --- |
| `color` | Color swatch + hex input |
| `fontSize` | Select `1px`…`90px` (configurable) |
| `fontWeight` | Select `100`–`900` (step 100) |
| `textDecoration` | `none`, `underline`, `overline`, `line-through` |
| `textAlign` | `left`, `center`, `right`, `justify` |
| `textTransform` | `none`, `capitalize`, `uppercase`, `lowercase`, `full-width`, `full-size-kana`, `math-auto` |

### Project-wide font-size range

```js
const config = {
  typography: { fontSizeMin: 1, fontSizeMax: 90 },
  components: { /* ... */ },
};
```

Resolution order: field `fontSizeMin` / `fontSizeMax` → `config.typography` → defaults `1` / `90`.

### Full example

```js
import { useTypographyStyle } from "@puckeditor/core";

const config = {
  typography: { fontSizeMin: 1, fontSizeMax: 90 },
  components: {
    Heading: {
      fields: {
        title: { type: "text" },
        titleStyle: { type: "typography", label: "Title style" },
      },
      defaultProps: {
        title: "Hello",
        titleStyle: {
          web: {
            color: "#111827",
            fontSize: "24px",
            fontWeight: "700",
            textDecoration: "none",
            textAlign: "left",
            textTransform: "none",
          },
          tablet: {
            color: "#111827",
            fontSize: "20px",
            fontWeight: "700",
            textDecoration: "none",
            textAlign: "left",
            textTransform: "none",
          },
          mobile: {
            color: "#111827",
            fontSize: "18px",
            fontWeight: "700",
            textDecoration: "none",
            textAlign: "left",
            textTransform: "none",
          },
        },
      },
      render: ({ title, titleStyle }) => {
        const style = useTypographyStyle(titleStyle);
        return <h1 style={style}>{title}</h1>;
      },
    },
  },
};
```

---

## 4. Spacing field (`type: "spacing"`)

One field with **Web / Tablet / Mobile** tabs for **padding** and **margin** (top / right / bottom / left).

### Where to pass it

```js
sectionSpacing: {
  type: "spacing",
  label: "Section spacing",
  // optional per-field overrides:
  // paddingMin: 0,
  // paddingMax: 200,
  // marginMin: 0,
  // marginMax: 200,
}
```

### Value shape

```js
{
  web: {
    padding: { top: "16px", right: "24px", bottom: "16px", left: "24px" },
    margin: { top: "0px", right: "auto", bottom: "0px", left: "auto" },
  },
  tablet: {
    padding: { top: "12px", right: "16px", bottom: "12px", left: "16px" },
    margin: { top: "0px", right: "0px", bottom: "0px", left: "0px" },
  },
  mobile: {
    padding: { top: "8px", right: "12px", bottom: "8px", left: "12px" },
    margin: { top: "0px", right: "0px", bottom: "0px", left: "0px" },
  },
}
```

Each side supports `auto` and `0px`…`200px` by default.

### Apply in render

Same idea as typography — use the hook so the Puck viewport switcher works:

```jsx
import { useSpacingStyle } from "@puckeditor/core";

render: ({ sectionSpacing }) => {
  const style = useSpacingStyle(sectionSpacing);
  return <section style={style}>...</section>;
}
```

### Project-wide range

```js
const config = {
  spacing: {
    paddingMin: 0,
    paddingMax: 200,
    marginMin: 0,
    marginMax: 200,
  },
  components: { /* ... */ },
};
```

Resolution order: field overrides → `config.spacing` → defaults `0` / `200`.

---

## 5. Boolean field (`type: "boolean"`)

Toggle switch with **Web** and **Mobile** only (no tablet).

### Where to pass it

```js
showSubtitle: {
  type: "boolean",
  label: "Show subtitle",
}
```

### Value shape

```js
{
  web: true,
  mobile: false,
}
```

A bare `true` / `false` still loads and applies to both devices.

### Apply in render

```jsx
import { useBooleanValue } from "@puckeditor/core";

render: ({ showSubtitle, subtitle }) => {
  const visible = useBooleanValue(showSubtitle);
  return visible ? <p>{subtitle}</p> : null;
}
```

Viewport mapping: width **&lt; 768** → `mobile`, otherwise → `web`.

---

## 6. Surface field (`type: "surface"`)

Section background + border controls with **Web / Tablet / Mobile**.

### Where to pass it

```js
sectionStyle: {
  type: "surface",
  label: "Section style",
}
```

### Value shape

```js
{
  web: {
    backgroundType: "solid", // or "gradient"
    backgroundColor: "#ffffff",
    gradientFrom: "#ffffff",
    gradientTo: "#e5e7eb",
    gradientDirection: "to bottom",
    borderWidth: "1px",
    borderStyle: "solid", // none | solid | dashed | dotted | double
    borderColor: "#e5e7eb",
    borderRadius: "8px",
  },
  tablet: { /* same keys */ },
  mobile: { /* same keys */ },
}
```

### Apply in render

```jsx
import { useSurfaceStyle } from "@puckeditor/core";

render: ({ sectionStyle }) => {
  const style = useSurfaceStyle(sectionStyle);
  return <section style={style}>...</section>;
}
```

### Controls-

| Area | Options |
| --- | --- |
| Background | Solid color **or** 2-color linear gradient + direction |
| Border | style, width (`0–20px`), color, radius (`0–100px`) |

---

## Quick reference

```ts
// Field — surface (background + border)
fields: { sectionStyle: { type: "surface" } }
// value: { web, tablet, mobile } with backgroundType/color/gradient + border*

useSurfaceStyle(value)
surfaceToStyle(value, widthOrBreakpoint)
surfaceToCssVars(value)
normalizeSurfaceValue(value)
```

---

## Quick reference (all)

```ts
// Component config — drawer preview (string or string[]; carousel when > 1)
previewImage?: string | string[];

// Component config — extra terms matched by the drawer search
keywords?: string[];

// Per-editor drawer scope (drawer only — config.components is untouched)
drawer?: {
  search?: boolean; // default true
  include?: string[];
  exclude?: string[];
  filter?: (componentName: string) => boolean;
}

// Header arrow toggles icon rail; PanelLeft toggles content panel
ui.pluginRailVisible?: boolean; // default true
ui.leftSideBarVisible?: boolean; // default true

// Field — responsive typography
fields: { titleStyle: { type: "typography" } }
// value: { web, tablet, mobile } each with color/fontSize/fontWeight/textDecoration/textAlign/textTransform

// Helpers (prefer useTypographyStyle in editor so viewport switcher works)
useTypographyStyle(value)
typographyToStyle(value, widthOrBreakpoint)
typographyToCssVars(value)
normalizeTypographyValue(value)

typography?: { fontSizeMin?: number; fontSizeMax?: number }

// Field — responsive spacing
fields: { sectionSpacing: { type: "spacing" } }
// value: { web, tablet, mobile } each with padding/margin { top, right, bottom, left }

useSpacingStyle(value)
spacingToStyle(value, widthOrBreakpoint)
spacingToCssVars(value)
normalizeSpacingValue(value)

spacing?: {
  paddingMin?: number; paddingMax?: number;
  marginMin?: number; marginMax?: number;
}

// Field — responsive boolean (web + mobile only)
fields: { showSubtitle: { type: "boolean" } }
// value: { web: boolean, mobile: boolean }

useBooleanValue(value)
resolveBooleanValue(value, widthOrBreakpoint)
normalizeBooleanValue(value)

// Field — surface (background + border, web/tablet/mobile)
fields: { sectionStyle: { type: "surface" } }
useSurfaceStyle(value)
```
