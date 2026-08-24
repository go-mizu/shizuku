# Tokens

`css/tokens.css` is the only file in Shizuku that defines a `--sz-*` value. If you find yourself typing a colour, a pixel measurement, a radius, or a duration anywhere else, the answer is either an existing token or a conversation about adding one.

## Two layers

Tokens are split into a ramp layer and a semantic layer, and the split is the reason the system has two themes without having two stylesheets.

The **ramp layer** is raw values with no meaning attached. `--sz-ink-700` is a colour. It is not "muted text". Components never reference it.

The **semantic layer** is what components use. `--sz-text-muted` means muted text, and it happens to resolve to `--sz-ink-700` in light and `--sz-ink-500` in dark. A component that writes `color: var(--sz-text-muted)` is correct in both themes and knows about neither.

The dark theme block overrides only the semantic layer. It inherits every ramp value from `:root`, which is exactly how the cascade resolves it and is why the two themes cannot drift apart in the ramps.

## Colour

### Ink

The cool neutral ramp: text, surfaces, borders, hairlines. Eleven steps from `--sz-ink-0` (white) to `--sz-ink-1000` (near black).

There is a small amount of blue in the hue channel, 250 degrees, at very low chroma. A pure grey next to a cyan accent reads as slightly yellow, and this stops it.

### Water

The accent ramp, a deep cyan-blue, eleven steps from 50 to 950. Two anchors are fixed and everything else is spaced around them: `--sz-water-600` is the light-theme accent and matches `#0E7490`, `--sz-water-400` is the dark-theme accent and matches `#22D3EE`.

Both ramps are written in OKLCH so that a step means the same perceived lightness in every hue. Read the numbers as lightness, chroma, hue. Lightness runs 0 to 1, chroma is roughly 0 to 0.4, hue is degrees.

### Status hues

Green, amber, and red, four steps each. They are used only by callouts, badges, and diagnostics. Each hue provides a foreground that is safe on the page background and a fill that is safe under that foreground, in both themes. That is four values, not two, because the light fill and the dark fill are on opposite sides of the ramp.

Do not reach for a status hue to make something look important. Red means data loss, a security hole, or an irreversible operation. Amber means this will hurt you. If you want emphasis, you want weight or the accent.

### Semantic colour

| Token | Meaning | Contract |
| --- | --- | --- |
| `--sz-bg` | The page | |
| `--sz-bg-subtle` | Sidebars, table headers, quiet panels | |
| `--sz-bg-code` | Code and terminal surfaces | |
| `--sz-surface` | Cards and dialogs that sit above the page | |
| `--sz-text` | Body prose | 7:1 on `--sz-bg`, AAA |
| `--sz-text-muted` | Metadata, captions, table headers | 4.5:1 on `--sz-bg`, AA |
| `--sz-text-faint` | Line numbers, decorative marks | 3:1 on `--sz-bg` |
| `--sz-text-inverse` | Text on a filled accent | |
| `--sz-border` | Hairlines between regions | |
| `--sz-border-strong` | Input and control borders | 3:1 on `--sz-bg` |
| `--sz-accent` | Links, active nav, primary fill | 4.5:1 on `--sz-bg` and on `--sz-bg-subtle` |
| `--sz-accent-hover` | Hovered links | 4.5:1 on `--sz-bg` |
| `--sz-accent-fill` | The quiet tint behind an accented region | |
| `--sz-accent-contrast` | Text on `--sz-accent` | 4.5:1 on `--sz-accent` |
| `--sz-focus` | The focus ring | 3:1 on every surface a focusable element sits on |
| `--sz-note-fg` / `--sz-note-bg` | Note callouts | 4.5:1 as a pair |
| `--sz-tip-fg` / `--sz-tip-bg` | Tip callouts | 4.5:1 as a pair |
| `--sz-warn-fg` / `--sz-warn-bg` | Warning callouts | 4.5:1 as a pair |
| `--sz-danger-fg` / `--sz-danger-bg` | Danger callouts, diagnostic errors | 4.5:1 as a pair |

Every row in that table that states a contract is a row in the `PAIRS` table in `scripts/contrast.mjs`, checked in both themes on every commit. The comment in `tokens.css`, the row in this table, and the row in the script have to agree. If you change one, change all three.

`--sz-focus` is deliberately a different hue from `--sz-accent`. A keyboard user has to be able to tell a focused link from a hovered one, and if the ring is the same colour as the link they cannot.

The focus ring is checked against the surfaces an element sits *on*, not against the element's own fill, because it is drawn with `outline-offset` and there is always a gap. That is why `--sz-accent` is not in the focus surface list even though buttons are filled with it.

## Type

Two faces. `--sz-font-sans` is Inter Variable, `--sz-font-mono` is JetBrains Mono. Both are self-hosted and subset, and both have a metric-matched fallback declared in `fonts.css` so that swapping in the real face shifts nothing on the page.

The two faces load differently on purpose. Inter uses `font-display: swap`, because prose in a fallback face for 100 milliseconds is fine. JetBrains Mono uses `font-display: optional`, because a code block that reflows mid-read is worse than a code block that renders in the fallback face for one visit.

The scale runs `--sz-text-xs` (0.75rem) to `--sz-text-5xl` (3rem). Every size has a matching `--sz-leading-*`, and you should use the pair. Body copy is `--sz-text-base` at `--sz-leading-base`, which is 1.7, generous enough to scan a long page.

`--sz-measure` is 72ch. The Prose component clamps to it. The page does not, because code blocks and tables are allowed to run wider than the text they sit among.

## Space

A 4px base: `--sz-space-1` through `--sz-space-24`, with gaps in the numbering where the scale skips. Nothing outside this scale, including one-off nudges. A one-off nudge is how vertical rhythm drifts, and it always arrives as a 3px correction that nobody can justify six months later.

## Radius

Four values, and nothing larger than 12px. A documentation site with 24px corners looks like a landing page wearing a lab coat.

## Motion

Three durations and one easing curve. Motion is for state changes only: a hover, a disclosure opening, a dialog appearing. There is no entrance animation on scroll anywhere in the system and there will not be one.

Under `prefers-reduced-motion: reduce` the durations drop to 1ms rather than to zero. The transition still exists, so the state change is still perceptible, but nothing moves. Removing the transition entirely makes some state changes genuinely hard to notice.

## Elevation

`--sz-shadow-sm` and `--sz-shadow-md` exist on light only. On dark they resolve to `none`, and elevation is carried by border and background lightness instead. A shadow does not read on a dark page; it just makes the edge muddy.

## Layout

`--sz-sidebar-width`, `--sz-toc-width`, `--sz-header-height`, `--sz-page-max`, `--sz-gutter`. These are tokens rather than numbers in `layout.css` because `--sz-header-height` is also needed by `scroll-padding-top` in `base.css`, and two files agreeing on a number by coincidence is a bug waiting for someone to change one of them.

## Adding a token

Adding a token is the expensive kind of change, because a token is forever and the second one that means almost the same thing is what kills a design system. Before you add one:

1. Say which existing token you tried and what specifically was wrong with it. "It was 2px too big" is not a reason to add a token, it is a reason to use the neighbouring step.
2. Give it a semantic name if a component will use it, or a ramp name if it is a raw value. Do not add a semantic token that only one component will ever use; that is a local custom property inside that component's file.
3. If it is a colour, add its contrast contract to `PAIRS` in `scripts/contrast.mjs` and to the table above in the same commit. A colour token with no stated contract cannot be checked, and a colour that cannot be checked will eventually be wrong.
4. Run `npm run check`.

Removing a token is cheap by comparison. Delete it, run the check, and Stylelint will tell you what still refers to it.
