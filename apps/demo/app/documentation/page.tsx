import type { Metadata } from "next";
import styles from "./styles.module.css";

export const metadata: Metadata = {
  title: "Documentation | Appscrip Page Builder",
  description:
    "Official docs for appscrip-page-builder-core: previewImage, drawer search, design fields, field parts, plugin rail, and viewport sync.",
};

const PKG = "appscrip-page-builder-core";
const VERSION = "0.1.3-experimental";

const tocGroups = [
  {
    label: "Start",
    items: [
      { id: "installation", label: "Installation" },
      { id: "quick-start", label: "Quick start" },
    ],
  },
  {
    label: "Editor UX",
    items: [
      { id: "preview-image", label: "previewImage" },
      { id: "drawer-search", label: "Drawer search & filtering" },
      { id: "plugin-rail", label: "Plugin icon rail" },
      { id: "viewport-sync", label: "Viewport sync" },
      { id: "field-parts", label: "Field parts" },
    ],
  },
  {
    label: "Design fields",
    items: [
      { id: "typography", label: "Typography" },
      { id: "spacing", label: "Spacing" },
      { id: "boolean", label: "Boolean" },
      { id: "surface", label: "Surface" },
    ],
  },
  {
    label: "Reference",
    items: [
      { id: "helpers", label: "Helpers & viewport" },
      { id: "reference", label: "API reference" },
    ],
  },
];

const featureCards = [
  {
    href: "#preview-image",
    kicker: "Blocks drawer",
    title: "previewImage",
    body: "Single or multi-image previews with a fixed frame and carousel arrows.",
  },
  {
    href: "#drawer-search",
    kicker: "Blocks drawer",
    title: "Search & filtering",
    body: "Find any block by name, keyword, or category — and scope the drawer per editor.",
  },
  {
    href: "#viewport-sync",
    kicker: "Canvas",
    title: "Viewport sync",
    body: "Web / Tablet / Mobile field tabs drive the editor canvas (two-way).",
  },
  {
    href: "#field-parts",
    kicker: "Fields panel",
    title: "Field parts",
    body: "Click canvas regions to narrow fields. Default icons when none passed.",
  },
  {
    href: "#typography",
    kicker: "Responsive",
    title: "Design fields",
    body: "Typography, spacing, boolean, and surface — ready for production pages.",
  },
  {
    href: "#plugin-rail",
    kicker: "Layout",
    title: "Plugin rail",
    body: "Header arrow hides only Blocks / Outline / Audit icons — not the list.",
  },
  {
    href: "#installation",
    kicker: "npm",
    title: "Install & ship",
    body: `Use ${PKG} in any React / Next app with the same Config → Data → Render flow.`,
  },
];

function Pre({
  children,
  label = "Code",
}: {
  children: string;
  label?: string;
}) {
  return (
    <div className={styles["DocsPage-codeBlock"]}>
      <div className={styles["DocsPage-codeLabel"]}>
        <span>{label}</span>
      </div>
      <pre className={styles["DocsPage-pre"]}>{children}</pre>
    </div>
  );
}

function TocList() {
  return (
    <>
      {tocGroups.map((group) => (
        <div key={group.label} className={styles["DocsPage-tocGroup"]}>
          <p className={styles["DocsPage-tocGroupLabel"]}>{group.label}</p>
          <ul className={styles["DocsPage-toc"]}>
            {group.items.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`}>{item.label}</a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </>
  );
}

export default function DocumentationPage() {
  return (
    <div className={styles.DocsPage}>
      <header className={styles["DocsPage-header"]}>
        <div className={styles["DocsPage-headerInner"]}>
          <a className={styles["DocsPage-logo"]} href="/">
            Page Builder
          </a>
          <nav className={styles["DocsPage-nav"]}>
            <a href="/">Home</a>
            <a href="/edit">Open editor</a>
            <a href="/documentation" data-active="true">
              Docs
            </a>
          </nav>
        </div>
      </header>

      <div className={styles["DocsPage-layout"]}>
        <aside className={styles["DocsPage-sidebar"]}>
          <div className={styles["DocsPage-sidebarCard"]}>
            <p className={styles["DocsPage-sidebarTitle"]}>On this page</p>
            <TocList />
          </div>
        </aside>

        <main className={styles["DocsPage-content"]}>
          <details className={styles["DocsPage-mobileToc"]}>
            <summary>On this page</summary>
            <TocList />
          </details>

          <section className={styles["DocsPage-hero"]} aria-label="Documentation intro">
            <div className={styles["DocsPage-heroInner"]}>
              <div className={styles["DocsPage-badges"]}>
                <span className={styles["DocsPage-badge"]}>Official docs</span>
                <span className={styles["DocsPage-badge"]}>{PKG}</span>
                <span className={styles["DocsPage-badge"]}>{VERSION}</span>
              </div>
              <h1>Build pages with confidence</h1>
              <p className={styles["DocsPage-heroLead"]}>
                Appscrip Page Builder is our production fork of Puck 0.22.2.
                Install the package, wire your components, and use the custom
                fields and editor UX your team already ships with.
              </p>
              <div className={styles["DocsPage-heroActions"]}>
                <a className={styles["DocsPage-btnPrimary"]} href="#installation">
                  Get started
                </a>
                <a className={styles["DocsPage-btnGhost"]} href="/edit">
                  Try the editor
                </a>
                <a
                  className={styles["DocsPage-btnGhost"]}
                  href="https://www.npmjs.com/package/appscrip-page-builder-core"
                  target="_blank"
                  rel="noreferrer"
                >
                  View on npm
                </a>
              </div>
            </div>
          </section>

          <div className={styles["DocsPage-featureGrid"]}>
            {featureCards.map((card) => (
              <a
                key={card.href}
                className={styles["DocsPage-featureCard"]}
                href={card.href}
              >
                <p className={styles["DocsPage-featureKicker"]}>{card.kicker}</p>
                <strong>{card.title}</strong>
                <span>{card.body}</span>
              </a>
            ))}
          </div>

          <section id="installation" className={styles["DocsPage-section"]}>
            <h2>Installation</h2>
            <p className={styles["DocsPage-sectionLead"]}>
              Add the package to any React 18+ app. Bump the version after you
              publish new features from this repo.
            </p>
            <Pre label="Shell">{`npm install ${PKG}
# or
yarn add ${PKG}
# or
pnpm add ${PKG}`}</Pre>
            <p>
              Import the editor, styles, and helpers from the package root:
            </p>
            <Pre label="TypeScript">{`import { Puck, Render } from "${PKG}";
import "${PKG}/puck.css";`}</Pre>
            <p>For React Server Components / published pages without the editor:</p>
            <Pre label="RSC">{`import { Render } from "${PKG}/rsc";`}</Pre>
            <div className={styles["DocsPage-tip"]}>
              <strong>Tip</strong>
              Same <code>config</code> for editor and published{" "}
              <code>Render</code>. Persist JSON <code>data</code> yourself — no
              vendor lock-in.
            </div>
          </section>

          <section id="quick-start" className={styles["DocsPage-section"]}>
            <h2>Quick start</h2>
            <p className={styles["DocsPage-sectionLead"]}>
              Define components with design fields, set{" "}
              <code>defaultProps</code>, and apply styles with the matching hooks
              inside <code>render</code>.
            </p>
            <Pre label="Editor.tsx">{`import {
  Puck,
  useTypographyStyle,
  useSpacingStyle,
  useBooleanValue,
  useSurfaceStyle,
} from "${PKG}";
import "${PKG}/puck.css";

const config = {
  components: {
    Hero: {
      label: "Hero",
      previewImage: [
        "https://your-cdn.com/previews/hero-1.png",
        "https://your-cdn.com/previews/hero-2.png",
      ],
      fields: {
        title: { type: "text", part: "heading" },
        titleStyle: { type: "typography", label: "Title style", part: "heading" },
        showSubtitle: { type: "boolean", label: "Show subtitle" },
        sectionSpacing: { type: "spacing", label: "Section spacing" },
        sectionStyle: { type: "surface", label: "Section style" },
      },
      parts: {
        heading: { label: "Heading" }, // optional labelIcon — default used if omitted
      },
      defaultProps: {
        title: "Hero",
        titleStyle: {
          web: {
            color: "#111827",
            fontSize: "48px",
            fontWeight: "700",
            textDecoration: "none",
            textAlign: "left",
            textTransform: "none",
          },
          tablet: { /* ... */ },
          mobile: { /* ... */ },
        },
        showSubtitle: { web: true, mobile: true },
        sectionSpacing: {
          web: {
            padding: { top: "48px", right: "24px", bottom: "48px", left: "24px" },
            margin: { top: "0px", right: "0px", bottom: "0px", left: "0px" },
          },
          tablet: { /* ... */ },
          mobile: { /* ... */ },
        },
        sectionStyle: {
          web: {
            backgroundType: "solid",
            backgroundColor: "#1450d2",
            gradientFrom: "#1450d2",
            gradientTo: "#0b3a9e",
            gradientDirection: "to bottom",
            borderWidth: "0px",
            borderStyle: "none",
            borderColor: "#e5e7eb",
            borderRadius: "0px",
          },
          tablet: { /* ... */ },
          mobile: { /* ... */ },
        },
      },
      render: ({ title, titleStyle, showSubtitle, sectionSpacing, sectionStyle, puck }) => {
        const titleCss = useTypographyStyle(titleStyle);
        const spacingCss = useSpacingStyle(sectionSpacing);
        const surfaceCss = useSurfaceStyle(sectionStyle);
        const visible = useBooleanValue(showSubtitle);

        return (
          <section style={{ ...spacingCss, ...surfaceCss }}>
            <h1 style={titleCss} {...puck.part("heading")}>{title}</h1>
            {visible ? <p>Subtitle</p> : null}
          </section>
        );
      },
    },
  },
};

export function Editor({ data, onPublish }) {
  return <Puck config={config} data={data} onPublish={onPublish} />;
}`}</Pre>
            <div className={styles["DocsPage-note"]}>
              <strong>Important</strong>
              The canvas is CSS-scaled. Prefer <code>useTypographyStyle</code>,{" "}
              <code>useSpacingStyle</code>, <code>useBooleanValue</code>, and{" "}
              <code>useSurfaceStyle</code> so Web / Tablet / Mobile tabs match
              the viewport switcher (see Viewport sync).
            </div>
          </section>

          <section id="preview-image" className={styles["DocsPage-section"]}>
            <h2>Component preview image</h2>
            <p className={styles["DocsPage-sectionLead"]}>
              Optional <code>previewImage</code> on a component config shows an
              info icon in the Blocks drawer. Hovering opens a portaled preview
              in a fixed ~360×200 frame (short/wide images are letterboxed).
            </p>
            <h3>Usage</h3>
            <Pre label="Config">{`// Single image (still fully supported)
previewImage: "https://your-cdn.com/previews/hero.png",

// Multiple images — carousel with arrows when length > 1
previewImage: [
  "https://your-cdn.com/previews/hero-1.png",
  "https://your-cdn.com/previews/hero-2.png",
],`}</Pre>
            <div className={styles["DocsPage-tableWrap"]}>
              <table>
                <thead>
                  <tr>
                    <th>Condition</th>
                    <th>Result</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <code>string</code> or one-item array
                    </td>
                    <td>Info icon; hover shows that image (no arrows)</td>
                  </tr>
                  <tr>
                    <td>
                      <code>string[]</code> with 2+ URLs
                    </td>
                    <td>Carousel with left/right arrows + position</td>
                  </tr>
                  <tr>
                    <td>
                      <code>previewImage</code> omitted
                    </td>
                    <td>No info icon</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className={styles["DocsPage-tip"]}>
              <strong>Try it</strong>
              Open the demo editor and hover the info icon on{" "}
              <strong>Hero</strong> — it uses two preview images.
            </div>
          </section>

          <section id="drawer-search" className={styles["DocsPage-section"]}>
            <h2>Drawer search &amp; filtering</h2>
            <p className={styles["DocsPage-sectionLead"]}>
              The Blocks panel opens with a search box. Typing switches the list
              from categories to a ranked flat result list, each result labelled
              with the category it came from. Clearing restores the categories
              with your expand / collapse state untouched.
            </p>
            <h3>What a query matches</h3>
            <p>
              Queries are case-insensitive, split on camelCase, and every word
              must match — so <code>referral share</code> and{" "}
              <code>share referral</code> both find{" "}
              <code>GiveawayShareReferralSection</code>, but{" "}
              <code>referral checkout</code> finds nothing.
            </p>
            <div className={styles["DocsPage-tableWrap"]}>
              <table>
                <thead>
                  <tr>
                    <th>Matched against</th>
                    <th>Rank</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <code>label</code>
                    </td>
                    <td>Highest — exact, then word, then prefix, then partial</td>
                  </tr>
                  <tr>
                    <td>Registered component name</td>
                    <td>Below the label</td>
                  </tr>
                  <tr>
                    <td>
                      <code>keywords</code>
                    </td>
                    <td>Below the name</td>
                  </tr>
                  <tr>
                    <td>Category title</td>
                    <td>Lowest — lets you type a category to list its blocks</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <h3>Keywords</h3>
            <p>
              Add synonyms your label doesn&apos;t carry, so editors find a block
              by the word they actually use:
            </p>
            <Pre label="Config">{`const Hero: ComponentConfig<HeroProps> = {
  label: "Hero",
  keywords: ["banner", "above the fold", "masthead", "cta"],
  fields: { /* ... */ },
};`}</Pre>
            <h3>Per-editor filtering</h3>
            <p>
              One merged config can power several editors. The <code>drawer</code>{" "}
              prop narrows what a given editor <em>offers</em> without touching{" "}
              <code>config.components</code>, so a page that already contains a
              hidden block still renders and edits normally.
            </p>
            <Pre label="JSX">{`<Puck
  config={mergedConfig}
  data={data}
  drawer={{
    // Allowlist for a blog-only editor
    include: ["BlogHero", "BlogList", "AuthorCard"],
    // Or subtract from everything
    exclude: ["LegacyBanner"],
    // Or decide per component
    filter: (name) => !name.startsWith("Internal"),
    // Hide the search box entirely
    search: true,
  }}
/>`}</Pre>
            <div className={styles["DocsPage-tableWrap"]}>
              <table>
                <thead>
                  <tr>
                    <th>Option</th>
                    <th>Behaviour</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <code>include</code>
                    </td>
                    <td>Allowlist. Only these components are offered</td>
                  </tr>
                  <tr>
                    <td>
                      <code>exclude</code>
                    </td>
                    <td>
                      Denylist, applied after <code>include</code>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <code>filter</code>
                    </td>
                    <td>Predicate, applied last. Memoize it to avoid re-renders</td>
                  </tr>
                  <tr>
                    <td>
                      <code>search</code>
                    </td>
                    <td>
                      Set <code>false</code> to hide the search box. Default{" "}
                      <code>true</code>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              A category left empty by the filter is hidden, and search only ever
              searches what the filter allows. This is separate from the{" "}
              <code>insert</code> permission: a filtered-out block isn&apos;t
              listed at all, while a block without <code>insert</code> is listed
              but not draggable.
            </p>
            <div className={styles["DocsPage-tip"]}>
              <strong>Try it</strong>
              Open the demo editor and type <strong>banner</strong> — it finds{" "}
              <strong>Hero</strong> through its <code>keywords</code>, not its
              label.
            </div>
          </section>

          <section id="plugin-rail" className={styles["DocsPage-section"]}>
            <h2>Plugin icon rail</h2>
            <p className={styles["DocsPage-sectionLead"]}>
              The header <strong>arrow</strong> toggles only the narrow Blocks /
              Outline / Audit <strong>icon rail</strong>. The wider content panel
              stays — use <code>PanelLeft</code> for that.
            </p>
            <div className={styles["DocsPage-tableWrap"]}>
              <table>
                <thead>
                  <tr>
                    <th>Action</th>
                    <th>Effect</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Click header arrow</td>
                    <td>
                      Toggles <code>pluginRailVisible</code> (content panel
                      stays)
                    </td>
                  </tr>
                  <tr>
                    <td>Header PanelLeft</td>
                    <td>
                      Toggles <code>leftSideBarVisible</code> (content panel)
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <h3>Optional initial UI</h3>
            <Pre label="JSX">{`<Puck
  config={config}
  data={data}
  ui={{
    pluginRailVisible: true,
    leftSideBarVisible: true,
  }}
/>`}</Pre>
          </section>

          <section id="viewport-sync" className={styles["DocsPage-section"]}>
            <h2>Viewport sync</h2>
            <p className={styles["DocsPage-sectionLead"]}>
              Web / Tablet / Mobile tabs on design fields stay in sync with the
              canvas viewport switcher.
            </p>
            <ul>
              <li>
                Click <strong>Tablet</strong> in a field → canvas switches to
                tablet width
              </li>
              <li>
                Change the top viewport control → field tabs update to match
              </li>
            </ul>
            <p>Future design fields should reuse the shared hook:</p>
            <Pre label="TypeScript">{`import { useSyncedDeviceBreakpoint } from "${PKG}";

const [activeDevice, setActiveDevice] = useSyncedDeviceBreakpoint([
  "web",
  "tablet",
  "mobile",
]);`}</Pre>
            <p>
              Boolean fields only expose Web / Mobile; tablet canvas maps to the
              Web tab.
            </p>
          </section>

          <section id="typography" className={styles["DocsPage-section"]}>
            <h2>Typography field</h2>
            <p className={styles["DocsPage-sectionLead"]}>
              Field type <code>&quot;typography&quot;</code> with Web / Tablet /
              Mobile tabs for color, size, weight, decoration, alignment, and
              transform.
            </p>
            <h3>Field definition</h3>
            <Pre label="Field">{`titleStyle: {
  type: "typography",
  label: "Title style",
  // optional: fontSizeMin, fontSizeMax
}`}</Pre>
            <h3>Value shape</h3>
            <Pre label="JSON">{`{
  web: {
    color: "#111827",
    fontSize: "48px",
    fontWeight: "700",
    textDecoration: "none",
    textAlign: "left",
    textTransform: "none",
  },
  tablet: { /* same keys */ },
  mobile: { /* same keys */ },
}`}</Pre>
            <p>
              Legacy flat values (<code>{`{ color, fontSize, ... }`}</code>) still
              load as the web baseline.
            </p>
            <h3>Apply in render</h3>
            <Pre label="Render">{`import { useTypographyStyle } from "${PKG}";

render: ({ title, titleStyle }) => {
  const style = useTypographyStyle(titleStyle);
  return <h1 style={style}>{title}</h1>;
}`}</Pre>
            <h3>Project-wide font-size range</h3>
            <Pre label="Config">{`const config = {
  typography: { fontSizeMin: 1, fontSizeMax: 90 },
  components: { /* ... */ },
};`}</Pre>
          </section>

          <section id="spacing" className={styles["DocsPage-section"]}>
            <h2>Spacing field</h2>
            <p className={styles["DocsPage-sectionLead"]}>
              Field type <code>&quot;spacing&quot;</code> with Web / Tablet /
              Mobile tabs for padding and margin. Each side supports{" "}
              <code>auto</code> and <code>0px</code>–<code>200px</code> by
              default.
            </p>
            <h3>Field definition</h3>
            <Pre label="Field">{`sectionSpacing: {
  type: "spacing",
  label: "Section spacing",
  // optional: paddingMin, paddingMax, marginMin, marginMax
}`}</Pre>
            <h3>Value shape</h3>
            <Pre label="JSON">{`{
  web: {
    padding: { top: "16px", right: "24px", bottom: "16px", left: "24px" },
    margin: { top: "0px", right: "auto", bottom: "0px", left: "auto" },
  },
  tablet: { /* ... */ },
  mobile: { /* ... */ },
}`}</Pre>
            <h3>Apply in render</h3>
            <Pre label="Render">{`import { useSpacingStyle } from "${PKG}";

render: ({ sectionSpacing }) => {
  const style = useSpacingStyle(sectionSpacing);
  return <section style={style}>...</section>;
}`}</Pre>
          </section>

          <section id="boolean" className={styles["DocsPage-section"]}>
            <h2>Boolean field</h2>
            <p className={styles["DocsPage-sectionLead"]}>
              Toggle with <strong>Web</strong> and <strong>Mobile</strong> only.
              Width &lt; 768 → <code>mobile</code>, otherwise → <code>web</code>.
            </p>
            <Pre label="Field + render">{`showSubtitle: {
  type: "boolean",
  label: "Show subtitle",
}

// value
{ web: true, mobile: false }

import { useBooleanValue } from "${PKG}";

render: ({ showSubtitle, subtitle }) => {
  const visible = useBooleanValue(showSubtitle);
  return visible ? <p>{subtitle}</p> : null;
}`}</Pre>
          </section>

          <section id="surface" className={styles["DocsPage-section"]}>
            <h2>Surface field</h2>
            <p className={styles["DocsPage-sectionLead"]}>
              Background + border controls with Web / Tablet / Mobile. Solid or
              2-color linear gradient.
            </p>
            <Pre label="Field + render">{`sectionStyle: {
  type: "surface",
  label: "Section style",
}

// value (per breakpoint)
{
  backgroundType: "solid", // or "gradient"
  backgroundColor: "#ffffff",
  gradientFrom: "#ffffff",
  gradientTo: "#e5e7eb",
  gradientDirection: "to bottom",
  borderWidth: "1px",
  borderStyle: "solid",
  borderColor: "#e5e7eb",
  borderRadius: "8px",
}

import { useSurfaceStyle } from "${PKG}";

render: ({ sectionStyle }) => {
  const style = useSurfaceStyle(sectionStyle);
  return <section style={style}>...</section>;
}`}</Pre>
          </section>

          <section id="field-parts" className={styles["DocsPage-section"]}>
            <h2>Field parts</h2>
            <p className={styles["DocsPage-sectionLead"]}>
              Group fields into selectable regions. Click a region on the canvas
              (or a part row) to narrow the fields panel.
            </p>
            <h3>Three things to add</h3>
            <Pre label="Config + render">{`parts: {
  heading: { label: "Heading" }, // labelIcon optional
  buttons: { label: "Buttons", labelIcon: <MousePointerClick size={16} /> },
},

fields: {
  title: { type: "text", part: "heading" },
  titleStyle: { type: "typography", part: "heading" },
  buttons: { type: "array", part: "buttons", arrayFields: { /* ... */ } },
},

// Spread props — don't wrap:
<h1 {...puck.part("heading")}>{title}</h1>
{buttons.map((button, i) => (
  <Button key={i} {...puck.part("buttons", i)}>{button.label}</Button>
))}`}</Pre>
            <div className={styles["DocsPage-tableWrap"]}>
              <table>
                <thead>
                  <tr>
                    <th>Part option</th>
                    <th>Behavior</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <code>label</code>
                    </td>
                    <td>Shown on the part row (defaults to the key)</td>
                  </tr>
                  <tr>
                    <td>
                      <code>labelIcon</code>
                    </td>
                    <td>
                      Optional. If omitted, Lucide <code>Component</code> is the
                      default icon
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <code>visible: false</code>
                    </td>
                    <td>Hides the part and its fields</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className={styles["DocsPage-tip"]}>
              <strong>Try it</strong>
              Select <strong>Hero</strong> in the editor — Subtitle / Description
              use the default icon; Heading / Buttons / Image pass custom icons.
            </div>
          </section>

          <section id="helpers" className={styles["DocsPage-section"]}>
            <h2>Helpers & viewport</h2>
            <p className={styles["DocsPage-sectionLead"]}>
              Hooks for the editor; plain helpers for SSR / published pages.
            </p>
            <div className={styles["DocsPage-tableWrap"]}>
              <table>
                <thead>
                  <tr>
                    <th>Field</th>
                    <th>Hook (prefer in editor)</th>
                    <th>Plain helpers</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>typography</td>
                    <td>
                      <code>useTypographyStyle</code>
                    </td>
                    <td>
                      <code>typographyToStyle</code>,{" "}
                      <code>typographyToCssVars</code>,{" "}
                      <code>normalizeTypographyValue</code>
                    </td>
                  </tr>
                  <tr>
                    <td>spacing</td>
                    <td>
                      <code>useSpacingStyle</code>
                    </td>
                    <td>
                      <code>spacingToStyle</code>,{" "}
                      <code>spacingToCssVars</code>,{" "}
                      <code>normalizeSpacingValue</code>
                    </td>
                  </tr>
                  <tr>
                    <td>boolean</td>
                    <td>
                      <code>useBooleanValue</code>
                    </td>
                    <td>
                      <code>resolveBooleanValue</code>,{" "}
                      <code>normalizeBooleanValue</code>
                    </td>
                  </tr>
                  <tr>
                    <td>surface</td>
                    <td>
                      <code>useSurfaceStyle</code>
                    </td>
                    <td>
                      <code>surfaceToStyle</code>,{" "}
                      <code>surfaceToCssVars</code>,{" "}
                      <code>normalizeSurfaceValue</code>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              Width mapping: <code>&lt;768</code> mobile,{" "}
              <code>&lt;1024</code> tablet, else web.
            </p>
            <Pre label="Published page">{`import { typographyToStyle } from "${PKG}";

style={typographyToStyle(titleStyle, viewportWidth)}`}</Pre>
          </section>

          <section id="reference" className={styles["DocsPage-section"]}>
            <h2>API reference</h2>
            <p className={styles["DocsPage-sectionLead"]}>
              Quick map of the public surface your app will use most often.
            </p>
            <Pre label="Reference">{`// Package
import { Puck, Render, /* helpers */ } from "${PKG}";
import "${PKG}/puck.css";
import { Render as ServerRender } from "${PKG}/rsc";

// Component config — drawer preview (string | string[])
previewImage?: string | string[];

// Component config — extra terms for drawer search
keywords?: string[];

// Per-editor drawer scope (drawer only — config.components is untouched)
drawer?: {
  search?: boolean; // default true
  include?: string[];
  exclude?: string[];
  filter?: (componentName: string) => boolean;
}

// UI — arrow toggles rail; PanelLeft toggles content panel
ui.pluginRailVisible?: boolean; // default true
ui.leftSideBarVisible?: boolean; // default true

// Field parts
parts?: { [name]: { label?, labelIcon?, visible? } }
fields: { title: { type: "text", part: "heading" } }
// render: {...puck.part("heading")} / {...puck.part("buttons", index)}

// Design fields
fields: { titleStyle: { type: "typography" } }
useTypographyStyle(value)
typography?: { fontSizeMin?: number; fontSizeMax?: number }

fields: { sectionSpacing: { type: "spacing" } }
useSpacingStyle(value)
spacing?: { paddingMin?, paddingMax?, marginMin?, marginMax? }

fields: { showSubtitle: { type: "boolean" } } // web + mobile
useBooleanValue(value)

fields: { sectionStyle: { type: "surface" } }
useSurfaceStyle(value)

// Viewport sync for custom design fields
useSyncedDeviceBreakpoint(["web", "tablet", "mobile"])`}</Pre>
          
           
          </section>
        </main>
      </div>
    </div>
  );
}
