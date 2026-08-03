# Appscrip Page Builder

**The visual editor for React** — Appscrip fork of [Puck](https://github.com/puckeditor/puck), published as [`appscrip-page-builder-core`](https://www.npmjs.com/package/appscrip-page-builder-core).

Build drag-and-drop page editing experiences with your own React components. You own the data; there is no vendor lock-in.

| | |
| --- | --- |
| **npm** | [`appscrip-page-builder-core`](https://www.npmjs.com/package/appscrip-page-builder-core) |
| **Current version** | `0.1.3-experimental` |
| **Based on** | `@puckeditor/core` **0.22.2** |
| **License** | MIT |

## What is this?

This package is a modular visual editor for React (including Next.js). Same core idea as upstream Puck:

1. Define a **config** (your components + fields + `render`)
2. Author pages in the **`<Puck>`** editor
3. Persist JSON **data**
4. Publish with **`<Render>`** (or the RSC entry)

On top of Puck 0.22.2, this fork adds TFM / Appscrip features for richer design controls, block previews, UI polish, and part-based field selection. See [Custom features](#custom-features) below.

## Install

```sh
npm i appscrip-page-builder-core
# or
yarn add appscrip-page-builder-core
```

Import styles once in your app:

```ts
import "appscrip-page-builder-core/puck.css";
```

## Quick start

### Editor

```jsx
// Editor.jsx
import { Puck } from "appscrip-page-builder-core";
import "appscrip-page-builder-core/puck.css";

const config = {
  components: {
    HeadingBlock: {
      label: "Heading",
      fields: {
        children: { type: "text" },
      },
      defaultProps: {
        children: "Hello world",
      },
      render: ({ children }) => <h1>{children}</h1>,
    },
  },
};

const initialData = {};

const save = (data) => {
  // Persist to your API / database
};

export function Editor() {
  return <Puck config={config} data={initialData} onPublish={save} />;
}
```

### Published page

```jsx
// Page.jsx
import { Render } from "appscrip-page-builder-core";

export function Page({ data }) {
  return <Render config={config} data={data} />;
}
```

### RSC (React Server Components)

```ts
import { Render } from "appscrip-page-builder-core/rsc";
```

## Custom features

Full details: [`packages/core/CUSTOM_FEATURES.md`](./packages/core/CUSTOM_FEATURES.md) and [`FIELD-PARTS.md`](./FIELD-PARTS.md).

### 1. Block preview image (`previewImage`)

Optional image URL(s) on a component config. Shows an info icon in the Blocks drawer; hover reveals the preview. Pass a `string` for one image, or `string[]` for a carousel (arrows appear when there is more than one).

```ts
Hero: {
  label: "Hero",
  // Single image (still supported):
  // previewImage: "https://your-cdn.com/previews/hero.png",
  previewImage: [
    "https://your-cdn.com/previews/hero-1.png",
    "https://your-cdn.com/previews/hero-2.png",
  ],
  fields: { /* ... */ },
  render: (props) => { /* ... */ },
}
```

### 2. Collapse plugin icon rail (header arrow)

Header arrow toggles only the narrow Blocks / Outline / Audit **icon rail**. The wider content panel (LAYOUT / component list) stays open; use the header **PanelLeft** icon to hide that.

```tsx
<Puck
  config={config}
  data={data}
  ui={{ pluginRailVisible: true, leftSideBarVisible: true }}
  onPublish={save}
/>
```

### 3. Design fields

Responsive field types for styling. Prefer the `use*` hooks in the editor so values follow the canvas viewport switcher.

| Field type | Breakpoints | Controls | Hook |
| --- | --- | --- | --- |
| `typography` | web / tablet / mobile | color, fontSize, fontWeight, textDecoration, textAlign, textTransform | `useTypographyStyle` |
| `spacing` | web / tablet / mobile | padding + margin (top/right/bottom/left) | `useSpacingStyle` |
| `boolean` | web / mobile | true / false per device | `useBooleanValue` |
| `surface` | web / tablet / mobile | solid/gradient background + border | `useSurfaceStyle` |

```jsx
import {
  useTypographyStyle,
  useSpacingStyle,
  useBooleanValue,
  useSurfaceStyle,
} from "appscrip-page-builder-core";

render: ({ title, titleStyle, sectionSpacing, showSubtitle, sectionStyle }) => {
  const titleCss = useTypographyStyle(titleStyle);
  const spacingCss = useSpacingStyle(sectionSpacing);
  const visible = useBooleanValue(showSubtitle);
  const surfaceCss = useSurfaceStyle(sectionStyle);

  return (
    <section style={{ ...spacingCss, ...surfaceCss }}>
      <h1 style={titleCss}>{title}</h1>
      {visible ? <p>Subtitle</p> : null}
    </section>
  );
};
```

Optional project-wide ranges on config:

```ts
const config = {
  typography: { fontSizeMin: 1, fontSizeMax: 90 },
  spacing: {
    paddingMin: 0,
    paddingMax: 200,
    marginMin: 0,
    marginMax: 200,
  },
  components: { /* ... */ },
};
```

### 4. Field parts (region-based selection)

Tag fields to visible regions of a component. Click a region on the canvas to narrow the fields panel to those fields only.

1. Declare `parts` on the component config  
2. Tag fields with `part: "heading"` (etc.)  
3. Spread `{...puck.part("heading")}` on the matching DOM nodes  

See [`FIELD-PARTS.md`](./FIELD-PARTS.md). Demo: `apps/demo/config/blocks/Hero`.

## Local development

This is a Yarn + Turborepo monorepo. Node `>=20`.

```sh
yarn
cd apps/demo
yarn dev
```

Useful paths:

| Path | Purpose |
| --- | --- |
| `packages/core` | Publishable editor package |
| `apps/demo` | Full playground + `/documentation` |
| `apps/docs` | Upstream-style docs site |
| `recipes/` | Next.js / React Router starters |

## Package exports

| Import | Use |
| --- | --- |
| `appscrip-page-builder-core` | Client editor (`Puck`, `Render`, fields, hooks, plugins) |
| `appscrip-page-builder-core/rsc` | Server-safe `Render` + data helpers |
| `appscrip-page-builder-core/puck.css` | Full editor styles |
| `appscrip-page-builder-core/no-external.css` | Styles without external font imports |

## Upstream

Based on [Puck](https://puckeditor.com) by the [Puck contributors](https://github.com/puckeditor/puck). Upstream docs and demos remain useful for core editor concepts (config, data, plugins, overrides, slots).

- [Puck documentation](https://puckeditor.com/docs)
- [Puck demo](https://demo.puckeditor.com/edit)
- [Puck GitHub](https://github.com/puckeditor/puck)

## License

MIT © [The Puck Contributors](https://github.com/puckeditor/puck/graphs/contributors) and Appscrip.
