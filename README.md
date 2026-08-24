# Shizuku

Shizuku (雫, "droplet") is the design system behind [go-mizu.dev](https://go-mizu.dev), the documentation and marketing site for [mizu](https://github.com/go-mizu/mizu).

It is plain CSS. There is no build step, no framework, no runtime, and no JavaScript required to render anything in it. You link one stylesheet and write HTML with `sz-` class names. That is the whole system.

## What this is for

A documentation site is read for hours at a time by people who are trying to get something working. Everything here follows from that.

Body text meets AAA contrast rather than AA, because the difference matters at hour three. The measure is clamped to roughly 72 characters. Colour is never the only carrier of meaning, so a callout has an icon and a label as well as a tint, and a diff line has a `+` or a `-` in the gutter. Motion is used for state changes only, never for entrances on scroll. Every interactive target is at least 24 pixels, and 44 on a coarse pointer.

Those are not aspirations written in a style guide. Most of them are checked by `npm run check` and fail the build.

## What this is not

It is not a component library for mizu users to install in their own applications. Nothing here is versioned for public consumption, and the class names, the tokens, and the markup shapes will change whenever the site needs them to.

It is not a Tailwind replacement or a general-purpose utility kit. There are nine utilities and the list is closed.

It is not themeable. There are exactly two themes, light and dark, and they are both maintained by hand.

## Look at it

```
git clone https://github.com/go-mizu/shizuku
cd shizuku
npm run preview
```

Then open <http://localhost:4321/preview/>. Or skip the server entirely and open `preview/index.html` in a browser, since nothing in the system needs one.

The preview page shows every token and every built component on a single page, in both themes. If something looks wrong there, it is wrong everywhere. Changing a token and reloading the page is the whole feedback loop.

## Use it

```html
<link rel="stylesheet" href="node_modules/@go-mizu/shizuku/css/shizuku.css">
```

or from a bundler:

```js
import "@go-mizu/shizuku";
```

Set the theme on the root element before first paint, which is the one place the system asks for a script:

```html
<script>
  const saved = localStorage.getItem("sz-theme");
  const dark = matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.dataset.theme =
    saved === "light" || saved === "dark" ? saved : dark ? "dark" : "light";
</script>
```

## The token contract

`css/tokens.css` is the only file in the system that defines a `--sz-*` value. Everything else consumes them. A literal colour anywhere in `css/components/` is a lint failure, not a code review comment.

Tokens come in two layers. The ramps (`--sz-ink-700`, `--sz-water-400`) are raw values and components never touch them. The semantic layer (`--sz-text`, `--sz-accent`, `--sz-danger-bg`) is what components use, and it is the layer that resolves differently between light and dark. This is why a single accent value can be correct on both a near-white and a near-black page: `--sz-accent` is `--sz-water-600` in light and `--sz-water-400` in dark, and no component ever knows the difference.

Read [docs/tokens.md](docs/tokens.md) for the full list and the rules for adding one.

## Enforcement

Every rule in this README that can be checked by a machine is checked by one. `npm run check` runs all three.

| Check | Command | What it stops |
| --- | --- | --- |
| Contrast | `node scripts/contrast.mjs` | A token change that quietly breaks a colour pair on a page nobody screenshotted. It resolves the token graph, converts OKLCH to relative luminance with no dependency, and checks 27 pairs in both themes. |
| Lint | `stylelint "css/**/*.css"` | Literal colours outside `tokens.css`, class names outside the `sz-` namespace, `!important` outside the one file that has a documented reason for it. |
| Registry | `node scripts/registry.mjs` | A class that belongs to no reviewed component. This is the mechanism that stops the system growing a second card, a third badge, and a fourth way to render a link. |

The registry check also warns about registered components that are not built yet. That is a warning rather than a failure, because a component is registered before it is built on purpose. It becomes a failure the moment the site ships a page that needs it.

## Layout

```
css/
  shizuku.css          entry point, declares the layer order and imports everything
  tokens.css           the only file that defines a --sz-* value
  fonts.css            @font-face and the metric-matched fallbacks
  base.css             element defaults, focus rings, scroll padding
  utilities.css        nine utilities, closed list
  components/
    prose.css          long-form text, measure, vertical rhythm
    code.css           code blocks, tabs, terminals, the Shiki dual-theme bridge
    callout.css        callouts, badges, kbd, steps
    reference.css      signatures, symbol cards, diagnostics, tables, budget bars
    layout.css         shell, header, sidebar, table of contents, buttons, dialog
components.txt         the component registry
preview/index.html     everything on one page, no build step
scripts/
  contrast.mjs         the contrast gate
  registry.mjs         the registry gate
```

## Contributing

Read [docs/contributing.md](docs/contributing.md) first. The short version is that adding a component means adding a line to `components.txt` before you write any CSS, and that line needs a review. Adding a token means arguing for why the existing ones do not work.

## Licence

MIT. See [LICENSE](LICENSE).
