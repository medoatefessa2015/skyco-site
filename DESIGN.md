# DESIGN.md — Sky design system

One token file, `sky-design.css`, loaded last on the accounting program (`sky-books-a026165e82.html`)
and on عهدتي (`ledger/index.html`). It restyles the existing screens; it does not change layout
structure, markup logic, data or behaviour.

## Reference

**IBM Carbon Design System** — a dense enterprise data product, the same genre as these screens
(ledgers, tables, forms), not a marketing site.

- Spacing scale: multiples of 2, 4 and 8 — `spacing-01..09` = 2, 4, 8, 12, 16, 24, 32, 40, 48 px
  (source: https://carbondesignsystem.com/elements/spacing/overview/)
- Typography: two sets; the **productive** set is the one for product screens where content is
  condensed to keep focus on the task (source: https://carbondesignsystem.com/elements/typography/overview/)
  Type sizes used here come from Carbon's px scale: 12, 14, 16, 18, 20, 24, 28, 32.
- Color: the **layering model** — page background, layer surfaces, one border colour per layer,
  text primary / secondary / placeholder (source: https://carbondesignsystem.com/elements/color/usage/)

Arabic RTL and the existing Cairo typeface stay. Nothing in this system assumes LTR.

## Tokens

| Group | Token | Value | Used for |
| --- | --- | --- | --- |
| Type | `--ds-fs-1..8` | 12 / 14 / 16 / 18 / 20 / 24 / 28 / 32 px | table heads, body, section titles, KPI numbers |
| Type | `--ds-lh-1` / `--ds-lh-2` | 1.35 / 1.6 | dense rows / body text |
| Space | `--ds-s-1..9` | 2 / 4 / 8 / 12 / 16 / 24 / 32 / 40 / 48 px | gaps and paddings |
| Radius | `--ds-r-1..3` | 4 / 8 / 12 px, `--ds-r-pill` | fields + buttons / cards + modals / chips |
| Elevation | `--ds-e-1..3` | 1 px hairline, card, modal | layered depth instead of coloured shadows |
| Surface | `--ds-bg`, `--ds-surface`, `--ds-surface-2`, `--ds-surface-3` | page, card, hover, inset | layering |
| Line | `--ds-line`, `--ds-line-2` | borders, table header rule | separation |
| Text | `--ds-text`, `--ds-text-2`, `--ds-text-3` | primary, secondary, placeholder | hierarchy |
| Brand | `--ds-brand`, `--ds-brand-2`, `--ds-brand-soft` | teal | primary actions, active nav |
| Semantic | `--ds-ok`, `--ds-warn`, `--ds-danger` (+ soft tints) | green / amber / red | amounts, status, destructive |
| Focus | `--ds-ring` | 3 px brand halo | keyboard focus on every control |

## Component rules

- **Fields** — flat white surface, 1 px `--ds-line` border, 8 px radius, brand border + halo on focus.
- **Buttons** — flat fill, 8 px radius, weight 700, 1 px press. Secondary buttons are a quiet
  `--ds-surface-2` chip with a border; destructive ones are a soft red tint, never a red gradient.
- **Cards** — 12 px radius, 1 px border, one hairline shadow. Cards that already carry a brand
  gradient keep their own background.
- **Navigation** — active item is a soft brand pill with a 3 px brand bar on the inline start
  (the right side in RTL). Hover is a neutral surface, never a gradient.
- **Segmented control / chips** — one flat active style: brand fill for chips, white raised pill for
  the segment inside a `--ds-surface-3` track.
- **Tables** — 12 px 700 header in secondary text, 8 px cell padding, hairline row rules, row hover
  on `--ds-surface-2`, and `tabular-nums` on every numeric cell so columns line up.
- **Focus** — every link, button, field and summary gets the same 2 px brand ring. This was missing.
- **Motion** — 140 ms transitions, all disabled under `prefers-reduced-motion`.

## How the tokens reach the two apps

Both apps already read CSS variables. `sky-design.css` defines `--ds-*` and then maps the legacy
names onto them (`--bg`, `--c`, `--t`, `--m`, `--b`, `--p`, `--card`, `--tx`, `--mut`, `--br`,
`--pri`, `--sh1`, `--sh2` …). So a token change lands everywhere without editing `acct.css`,
`acct2.css` or the ledger's inline style.

## Out of scope

- No markup, layout grid, breakpoint, copy or data changes.
- No new fonts: Cairo stays, to keep first paint fast on mobile.
- Reversible: delete the `<link>` to `sky-design.css` and both programs return to the previous look.
