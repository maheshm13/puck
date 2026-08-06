# Feature log (Appscrip Page Builder)

Track features and notable fixes added to **Appscrip Page Builder** (`appscrip-page-builder-core`) here.

**Rules for every developer**

1. When you add or change a feature, **add a new row at the top** of the table (newest first).
2. Keep it short: what shipped, where it lives, who did it, when.
3. Link deeper docs (`CUSTOM_FEATURES.md`, `FIELD-PARTS.md`, PRs) in the Notes column when useful.
4. Do **not** use this file for upstream Puck releases — that stays in `CHANGELOG.md`.

| Date | Feature | Summary | Main paths | Author | Notes |
| --- | --- | --- | --- | --- | --- |
| 2026-08-05 | Blocks drawer search + per-editor filtering | Search box above the component list (matches label, name, `keywords`, category); `drawer={{ include, exclude, filter, search }}` on `<Puck>` scopes the drawer without touching `config.components` | `packages/core/lib/search-components.ts`, `lib/use-component-list.tsx`, `Puck/components/Components/`, `Drawer/`, `types/{Config,API}` | — | Additive; results freeze mid-drag so dnd-kit keeps its draggable |
| 2026-08-03 | Docs UX redesign + feature docs rule | Professional `/documentation` UX; Cursor rule requires docs updates for new features only | `apps/demo/app/documentation/*`, `.cursor/rules/document-new-features.mdc` | — | Bug fixes exempt from docs page |
| 2026-08-03 | Demo docs refresh | `/documentation` updated for `appscrip-page-builder-core` + latest features | `apps/demo/app/documentation/page.tsx` | — | Package name, viewport sync, parts, multi-preview, rail |
| 2026-08-03 | Default part icon | Parts without `labelIcon` use Lucide `Component` instead of dashed-square placeholder | `packages/core/components/Puck/components/Fields/index.tsx` | — | Custom `labelIcon` still wins when passed |
| 2026-08-03 | Header arrow closes plugin rail only | Arrow toggles Blocks/Outline/Audit icon rail only; content panel stays (use PanelLeft for that) | `Header/`, `Layout/` | — | Rail and content panel are independent |
| 2026-08-03 | Preview popover fixed frame | Drawer preview uses a fixed ~360×200 frame so short/wide images don’t collapse to a thin bar | `packages/core/components/Drawer/styles.module.css` | — | Letterboxed with `object-fit: contain` |
| 2026-08-03 | Multi-image `previewImage` carousel | `previewImage` accepts `string \| string[]`. Multiple images show a drawer carousel with arrows; single string stays unchanged. | `packages/core/components/Drawer/`, `lib/normalize-preview-images.ts`, `types/Config.tsx` | — | Backward compatible with existing string configs |
| 2026-08-03 | Design-field ↔ canvas viewport sync | Web / Tablet / Mobile tabs in design fields also switch the editor canvas viewport (two-way). Shared hook for future fields. | `packages/core/lib/use-synced-device-breakpoint.ts`, design field components under `AutoField/fields/` | — | Use `useSyncedDeviceBreakpoint` for any new device tabs |
| 2026-08-03 | Cursor rules | Project rules so AI/devs avoid breaking editor, fields, and publish flow | `.cursor/rules/*.mdc` | — | Always-on + core / design-fields / publishing |
| 2026-08-03 | README refresh | Root README updated for `appscrip-page-builder-core` (install, custom features, exports) | `README.md` | — | Replaces upstream Puck-only readme |
| 2026-07 | Field parts | Click canvas regions to narrow the fields panel (`parts` + `field.part` + `puck.part()`) | `packages/core/lib/parts.ts`, `FIELD-PARTS.md`, Hero demo | — | See `FIELD-PARTS.md` |
| 2026-07 | Design fields | Responsive `typography`, `spacing`, `boolean`, `surface` fields + helpers | `packages/core/lib/{typography,spacing,boolean,surface}.ts`, `AutoField/fields/*` | — | See `CUSTOM_FEATURES.md` |
| 2026-07 | `previewImage` | Block preview image in the drawer on hover | `Drawer/`, `ComponentList/`, `Config.previewImage` | — | `CUSTOM_FEATURES.md` §1 |
| 2026-07 | Plugin rail collapse | Header control hides plugin rail + left panel (`pluginRailVisible`) | `Header/`, `Layout/`, `AppState.ui` | — | `CUSTOM_FEATURES.md` §2 |
| 2026-07 | Node / SSR polyfills | `node-entry` + AbortController/Event polyfills for consumer SSR | `bundle/abort-controller-polyfill.ts`, `scripts/write-node-entries.mjs` | — | Published as `appscrip-page-builder-core` |

## How to add an entry (copy this)

```md
| YYYY-MM-DD | Short name | One-line what & why | key/paths | Your name | Optional doc/PR link |
```

## Related docs

- Custom APIs: [`packages/core/CUSTOM_FEATURES.md`](./packages/core/CUSTOM_FEATURES.md)
- Field parts: [`FIELD-PARTS.md`](./FIELD-PARTS.md)
- Upstream releases: [`CHANGELOG.md`](./CHANGELOG.md)
