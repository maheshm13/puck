import type { Metadata } from "next";
import styles from "./styles.module.css";

export const metadata: Metadata = {
  title: "Documentation | Puck Custom Features",
  description:
    "How to use custom Puck fork features: previewImage, typography, spacing, boolean, surface, and plugin rail.",
};

const toc = [
  { id: "installation", label: "Installation" },
  { id: "quick-start", label: "Quick start" },
  { id: "preview-image", label: "previewImage" },
  { id: "plugin-rail", label: "Plugin rail collapse" },
  { id: "typography", label: "Typography field" },
  { id: "spacing", label: "Spacing field" },
  { id: "boolean", label: "Boolean field" },
  { id: "surface", label: "Surface field" },
  { id: "helpers", label: "Helpers & viewport" },
  { id: "reference", label: "API reference" },
];

function Pre({ children }: { children: string }) {
  return <pre className={styles["DocsPage-pre"]}>{children}</pre>;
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
         
            <a href="/documentation" data-active="true">
              Documentation
            </a>
          </nav>
        </div>
      </header>

      <div className={styles["DocsPage-layout"]}>
        <aside className={styles["DocsPage-sidebar"]}>
          <p className={styles["DocsPage-sidebarTitle"]}>On this page</p>
          <ul className={styles["DocsPage-toc"]}>
            {toc.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`}>{item.label}</a>
              </li>
            ))}
          </ul>
        </aside>

        <main className={styles["DocsPage-content"]}>
          <div className={styles["DocsPage-hero"]}>
            <p className={styles["DocsPage-eyebrow"]}>@puckeditor/core fork</p>
            <h1>Documentation</h1>
            <p>
              Guide to the custom features in this Puck 0.22.2 fork — written
              like a typical npm package README so your team can install, wire
              fields, and render responsive styles correctly in the editor and
              on published pages.
            </p>
          </div>

          <section id="installation" className={styles["DocsPage-section"]}>
            <h2>Installation</h2>
            <p>
              Install the published fork the same way you install any npm
              package. Replace the package name if you republish under your own
              scope.
            </p>
            <Pre>{`npm install @puckeditor/core
# or
yarn add @puckeditor/core
# or
pnpm add @puckeditor/core`}</Pre>
            <p>
              Peer dependencies are the same as upstream Puck (React 18+). Import
              the editor, styles, and helpers from the package root:
            </p>
            <Pre>{`import { Puck, Render } from "@puckeditor/core";
import "@puckeditor/core/dist/index.css";`}</Pre>
          </section>

          <section id="quick-start" className={styles["DocsPage-section"]}>
            <h2>Quick start</h2>
            <p>
              Define components with the new field types, set{" "}
              <code>defaultProps</code>, and apply styles with the matching hooks
              inside <code>render</code>.
            </p>
            <Pre>{`import {
  Puck,
  useTypographyStyle,
  useSpacingStyle,
  useBooleanValue,
  useSurfaceStyle,
} from "@puckeditor/core";

const config = {
  components: {
    Hero: {
      label: "Hero",
      previewImage: "https://your-cdn.com/previews/hero.png",
      fields: {
        title: { type: "text" },
        titleStyle: { type: "typography", label: "Title style" },
        showSubtitle: { type: "boolean", label: "Show subtitle" },
        sectionSpacing: { type: "spacing", label: "Section spacing" },
        sectionStyle: { type: "surface", label: "Section style" },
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
      render: ({ title, titleStyle, showSubtitle, sectionSpacing, sectionStyle }) => {
        const titleCss = useTypographyStyle(titleStyle);
        const spacingCss = useSpacingStyle(sectionSpacing);
        const surfaceCss = useSurfaceStyle(sectionStyle);
        const visible = useBooleanValue(showSubtitle);

        return (
          <section style={{ ...spacingCss, ...surfaceCss }}>
            <h1 style={titleCss}>{title}</h1>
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
              Important: Puck’s canvas is CSS-scaled. Do not rely on CSS media
              queries alone inside the editor. Prefer{" "}
              <code>useTypographyStyle</code>, <code>useSpacingStyle</code>,{" "}
              <code>useBooleanValue</code>, and <code>useSurfaceStyle</code> so
              Web / Tablet / Mobile tabs match the viewport switcher.
            </div>
          </section>

          <section id="preview-image" className={styles["DocsPage-section"]}>
            <h2>Component preview image</h2>
            <p>
              Optional <code>previewImage</code> on a component config shows an
              info icon in the Blocks drawer. Hovering opens a portaled preview
              (not clipped by the sidebar).
            </p>
            <h3>Usage</h3>
            <Pre>{`// Single image (legacy — still supported)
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
                    <td>Carousel with left/right arrows</td>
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
            <p>
              Prefer stable CDN URLs. Existing single-string configs keep working
              without changes.
            </p>
          </section>

          <section id="plugin-rail" className={styles["DocsPage-section"]}>
            <h2>Collapse plugin icon rail</h2>
            <p>
              The header arrow toggles only the narrow Blocks / Outline / Audit{" "}
              <strong>icon rail</strong>. The wider content panel (LAYOUT /
              components list) stays; use the header <code>PanelLeft</code> icon
              for that.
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
            <Pre>{`<Puck
  config={config}
  data={data}
  ui={{
    pluginRailVisible: true,
    leftSideBarVisible: true,
  }}
/>`}</Pre>
          </section>

          <section id="typography" className={styles["DocsPage-section"]}>
            <h2>Typography field</h2>
            <p>
              Field type <code>&quot;typography&quot;</code> with Web / Tablet /
              Mobile tabs. Each breakpoint has color, font size, weight,
              decoration, alignment, and text transform.
            </p>
            <h3>Field definition</h3>
            <Pre>{`titleStyle: {
  type: "typography",
  label: "Title style",
  // optional:
  // fontSizeMin: 1,
  // fontSizeMax: 90,
}`}</Pre>
            <h3>Value shape</h3>
            <Pre>{`{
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
              load and are treated as the web baseline.
            </p>
            <h3>Apply in render</h3>
            <Pre>{`import { useTypographyStyle } from "@puckeditor/core";

render: ({ title, titleStyle }) => {
  const style = useTypographyStyle(titleStyle);
  return <h1 style={style}>{title}</h1>;
}`}</Pre>
            <h3>Project-wide font-size range</h3>
            <Pre>{`const config = {
  typography: { fontSizeMin: 1, fontSizeMax: 90 },
  components: { /* ... */ },
};`}</Pre>
            <p>
              Resolution order: field overrides → <code>config.typography</code>{" "}
              → defaults <code>1</code> / <code>90</code>.
            </p>
          </section>

          <section id="spacing" className={styles["DocsPage-section"]}>
            <h2>Spacing field</h2>
            <p>
              Field type <code>&quot;spacing&quot;</code> with Web / Tablet /
              Mobile tabs for padding and margin (top / right / bottom / left).
              Each side supports <code>auto</code> and{" "}
              <code>0px</code>–<code>200px</code> by default.
            </p>
            <h3>Field definition</h3>
            <Pre>{`sectionSpacing: {
  type: "spacing",
  label: "Section spacing",
  // optional: paddingMin, paddingMax, marginMin, marginMax
}`}</Pre>
            <h3>Value shape</h3>
            <Pre>{`{
  web: {
    padding: { top: "16px", right: "24px", bottom: "16px", left: "24px" },
    margin: { top: "0px", right: "auto", bottom: "0px", left: "auto" },
  },
  tablet: { /* ... */ },
  mobile: { /* ... */ },
}`}</Pre>
            <h3>Apply in render</h3>
            <Pre>{`import { useSpacingStyle } from "@puckeditor/core";

render: ({ sectionSpacing }) => {
  const style = useSpacingStyle(sectionSpacing);
  return <section style={style}>...</section>;
}`}</Pre>
          </section>

          <section id="boolean" className={styles["DocsPage-section"]}>
            <h2>Boolean field</h2>
            <p>
              Toggle with <strong>Web</strong> and <strong>Mobile</strong> only
              (no tablet tab). Viewport mapping: width &lt; 768 →{" "}
              <code>mobile</code>, otherwise → <code>web</code>.
            </p>
            <Pre>{`showSubtitle: {
  type: "boolean",
  label: "Show subtitle",
}

// value
{ web: true, mobile: false }

// render
import { useBooleanValue } from "@puckeditor/core";

render: ({ showSubtitle, subtitle }) => {
  const visible = useBooleanValue(showSubtitle);
  return visible ? <p>{subtitle}</p> : null;
}`}</Pre>
            <p>
              A bare <code>true</code> / <code>false</code> still loads and
              applies to both devices.
            </p>
          </section>

          <section id="surface" className={styles["DocsPage-section"]}>
            <h2>Surface field</h2>
            <p>
              Background + border controls with Web / Tablet / Mobile. Background
              can be solid or a 2-color linear gradient.
            </p>
            <Pre>{`sectionStyle: {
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
  borderStyle: "solid", // none | solid | dashed | dotted | double
  borderColor: "#e5e7eb",
  borderRadius: "8px",
}

import { useSurfaceStyle } from "@puckeditor/core";

render: ({ sectionStyle }) => {
  const style = useSurfaceStyle(sectionStyle);
  return <section style={style}>...</section>;
}`}</Pre>
          </section>

          <section id="helpers" className={styles["DocsPage-section"]}>
            <h2>Helpers & viewport</h2>
            <p>
              Each responsive field ships hooks (editor-aware) and plain helpers
              (for SSR / published pages).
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
              Width mapping for plain helpers:{" "}
              <code>&lt;768</code> mobile, <code>&lt;1024</code> tablet, else
              web (boolean uses mobile below 768, web otherwise).
            </p>
            <Pre>{`import { typographyToStyle } from "@puckeditor/core";

style={typographyToStyle(titleStyle, viewportWidth)}`}</Pre>
          </section>

          <section id="reference" className={styles["DocsPage-section"]}>
            <h2>API reference</h2>
            <Pre>{`// Component config — drawer preview
previewImage?: string | string[];

// Initial / controlled UI — plugin rail
ui.pluginRailVisible?: boolean; // default true

// Field — responsive typography
fields: { titleStyle: { type: "typography" } }
useTypographyStyle(value)
typography?: { fontSizeMin?: number; fontSizeMax?: number }

// Field — responsive spacing
fields: { sectionSpacing: { type: "spacing" } }
useSpacingStyle(value)
spacing?: {
  paddingMin?: number; paddingMax?: number;
  marginMin?: number; marginMax?: number;
}

// Field — responsive boolean (web + mobile only)
fields: { showSubtitle: { type: "boolean" } }
useBooleanValue(value)

// Field — surface (background + border)
fields: { sectionStyle: { type: "surface" } }
useSurfaceStyle(value)`}</Pre>
            <p>
              Source of truth in the repo:{" "}
              <code>packages/core/CUSTOM_FEATURES.md</code>.
            </p>
            <footer className={styles["DocsPage-footer"]}>
              Custom features for this Puck 0.22.2 fork · Demo site documentation
            </footer>
          </section>
        </main>
      </div>
    </div>
  );
}
