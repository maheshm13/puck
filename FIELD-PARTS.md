# Field Parts

**What changed:** a component can now tell the editor which of its fields belong to which
visible region of itself — its heading, its buttons, its image. Click that region on the
canvas and the right-hand panel narrows to just those fields.

You add **three things**. You remove nothing, you rename nothing, and you migrate no data.

---

## Why

Registering a component means handing Puck one flat `fields` object. The panel renders it
in declaration order, as one list, for the whole section. A Hero with 13 fields gives the
editor 13 undifferentiated rows, and nothing says that `titleStyle` belongs to the heading
while `sectionSpacing` belongs to the outer container. The information exists in the
author's head and nowhere else.

Parts put it in the config.

---

## The three things

### 1. Declare the regions — `parts`

A new optional key on the component config, as a sibling of `fields`:

```tsx
parts: {
  heading: { label: "Heading", labelIcon: <Type size={16} /> },
  buttons: { label: "Buttons", labelIcon: <MousePointerClick size={16} /> },
  image:   { label: "Image",   labelIcon: <ImageIcon size={16} /> },
},
```

| key          | type           | notes                                                |
| ------------ | -------------- | ---------------------------------------------------- |
| `label`      | `string`       | Shown on the part's row. Defaults to the object key.  |
| `labelIcon`  | `ReactElement` | Optional. Falls back to Lucide `Component` if omitted. |
| `visible`    | `boolean`      | `false` hides the part **and its fields** entirely.   |

### 2. Tag the fields — `part`

A new optional key available on **every** field type, because it lives on `BaseField`:

```tsx
fields: {
  title:      { type: "text",       part: "heading" },
  titleStyle: { type: "typography", part: "heading" },
  buttons:    { type: "array",      part: "buttons", arrayFields: { ... } },

  // No `part` → stays at component level
  align: { type: "radio", options: [...] },
}
```

### 3. Mark the DOM — `puck.part()`

`puck` — the context object you already receive — gains a `part(name, index?)` method. It
returns props to **spread**:

```tsx
export const Hero = ({ title, buttons, puck }) => (
  <Section>
    <h1 {...puck.part("heading")}>{title}</h1>

    {buttons.map((button, i) => (
      <Button key={i} {...puck.part("buttons", i)}>{button.label}</Button>
    ))}
  </Section>
);
```

> **Spread it, don't wrap it.** There is deliberately no `<puck.Part>` component. A
> wrapper element would insert a node into your layout and break flex/grid sections.

---

## Before / after

```diff
  export const Hero: ComponentConfig<HeroProps> = {
    label: "Hero",
+   parts: {
+     heading: { label: "Heading" },
+     buttons: { label: "Buttons" },
+   },
    fields: {
-     title:      { type: "text" },
-     titleStyle: { type: "typography" },
-     buttons:    { type: "array", arrayFields: { label: { type: "text" } } },
+     title:      { type: "text",       part: "heading" },
+     titleStyle: { type: "typography", part: "heading" },
+     buttons:    { type: "array",      part: "buttons",
+                   arrayFields: { label: { type: "text" } } },
      align:      { type: "radio", options: [...] },
    },
    render: Hero,
  };
```

```diff
- <h1 style={titleStyle}>{title}</h1>
+ <h1 style={titleStyle} {...puck.part("heading")}>{title}</h1>

  {buttons.map((button, i) => (
-   <Button key={i}>{button.label}</Button>
+   <Button key={i} {...puck.part("buttons", i)}>{button.label}</Button>
  ))}
```

`HeroProps` is untouched. Saved page data is untouched.

---

## What the editor does with it

| Editor action                             | Panel shows                                     |
| ----------------------------------------- | ----------------------------------------------- |
| Click the section background              | Untagged fields + a row per part                |
| Click a marked region (heading, image, …)  | Only that part's fields, with a back button      |
| Click one button of several                | Only that button's fields, that array item open  |
| Click a part's row in the panel            | That part's fields (for an array, the whole array) |
| Click a nested component inside a slot     | That component's own fields (unchanged)         |

At component level, **declaration order is preserved**: a part's row takes the position of
its first field. So in the example above, the panel reads `Heading` → `Buttons` → `align`,
because that is the order you wrote them in. Reorder `fields` and the panel follows.

Each part row also shows a count of how many fields it holds.

---

## Arrays

Pass the index as the second argument. This is what makes "click *this* button" work rather
than just "click the buttons area":

```tsx
{buttons.map((button, i) => (
  <Button key={i} {...puck.part("buttons", i)}>{button.label}</Button>
))}
```

All indices map to the one `buttons` part, so you declare it once. Clicking the third
button selects the `buttons` part and expands the third array item.

The item to open is looked up through the array's recorded item ids rather than assumed
from the index, so it stays correct after the editor reorders the array.

---

## Rules worth knowing

**Untagged means component level.** A component with no `parts` at all behaves exactly as
it does today. This is opt-in per component; nothing changes until you tag something.

**Nested components always win.** Part resolution walks up from the click target and stops
at the first nested component boundary. So a component dropped into a slot inside a region
you marked still selects itself — you cannot accidentally swallow it into the parent's
part.

**`contentEditable` fields coexist.** Marking a part on an inline-editable element is fine
and encouraged: clicking the heading both focuses it for typing *and* narrows the panel to
the heading's fields.

**Conditional rendering is fine.** A part that only exists in some states (an image that
renders differently per `mode`) is not a problem. Mark it in each branch where it appears.

**The panel is the safety net.** A part's row is listed in the panel whether or not a
matching element exists on the canvas. If you tag fields with `part: "heading"` and forget
to spread `puck.part("heading")`, you lose the canvas shortcut — you never lose the ability
to edit those fields. In development you also get a console warning naming the part, once
per part, and only for parts never seen marked in the session.

**Slot fields never create a part row.** Slots are edited on the canvas, so a `slot` field
tagged with a part won't produce an empty group.

**Production output is clean.** `puck.part()` returns nothing outside the editor, so no
`data-puck-part` attributes appear in rendered pages.

**Custom components need to forward `data-*`.** Spreading onto a plain DOM element always
works. Spreading onto your own component only works if it forwards data attributes to the
DOM — core's `Button` does this via `filterDataAttrs`.

---

## Current limitations

- **No compile-time link** between `parts` keys and `part` values. A typo in `part:
  "headng"` is caught by the development console warning, not by TypeScript.
- **Root config**: `parts` will group fields in the panel for `config.root`, but root isn't
  a canvas component, so those parts are not clickable on the canvas.
- **Hovering a part's row in the panel does not highlight the region on the canvas.** The
  canvas → panel direction works; panel → canvas highlight is not implemented.
- **One outline at a time.** Hovering a region while another is selected shows the hovered
  one only, not both.

---

## Checklist for a new component

1. Look at your `render` output and name the regions an editor would want to click.
2. Add `parts: { … }` with a `label` (and ideally a `labelIcon`) for each.
3. Add `part: "<name>"` to each field that belongs to a region. Leave whole-component
   fields (spacing, background, alignment) untagged.
4. Spread `{...puck.part("<name>")}` onto the matching element in `render`. Pass the index
   for array items.
5. Load the editor, click each region, and confirm no part warnings in the console.

---

## Type reference

```ts
// Available on every field type
interface BaseField {
  part?: string;
}

// On ComponentConfig, sibling of `fields`
type PartConfig = {
  label?: string;
  labelIcon?: ReactElement;
  visible?: boolean;
};

parts?: Record<string, PartConfig>;

// On the injected `puck` context
type PuckContext = {
  part: (name: string, index?: number) => { "data-puck-part"?: string };
  // …existing members unchanged
};
```

Working example: [`apps/demo/config/blocks/Hero`](apps/demo/config/blocks/Hero) —
`client.tsx` for the config, `Hero.tsx` for the render markers.
