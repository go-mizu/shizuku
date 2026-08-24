# Components

Every class in `css/components/` belongs to a component listed in [`components.txt`](../components.txt). `scripts/registry.mjs` enforces that, so a class that belongs to nothing fails the build.

A component here is a class name and a documented markup shape. There is no JavaScript and no template. The docs site wraps most of these in an Astro component so that the shape is written once, but the CSS does not know or care about that, and the preview page uses plain HTML for all of them.

This page documents the components that are built. The registry also lists components that are planned but not styled yet, which the registry check reports as a warning. That is deliberate: a name is reserved in review, before anyone writes CSS under it.

## The rules that apply to all of them

Colour is never the only carrier of meaning. A callout has an icon and a label. A diff line has a `+` or a `-` in the gutter. A budget bar over its limit carries a data attribute and not just a red fill.

Anything that scrolls is focusable. A `<pre>` with `overflow-x: auto` and no `tabindex` cannot be scrolled by a keyboard user at all, so every scrollable region in the system takes `tabindex="0"` and an `aria-label` describing what it holds.

Interactive targets are at least 24 pixels on the block axis, and at least 44 when the pointer is coarse.

Components use the semantic token layer and never a numbered ramp step. See [tokens.md](tokens.md).

## Layout

### AppShell

The three arrangements: one column below 1024px, sidebar plus content at 1024px, sidebar plus content plus right rail at 1280px. The grid columns are the layout tokens, so nothing in the shell hard-codes a width.

```html
<div class="sz-shell">
  <aside class="sz-sidebar">...</aside>
  <main class="sz-main" id="main">...</main>
  <nav class="sz-toc" aria-label="On this page">...</nav>
</div>
```

### Header

Sticky, `--sz-header-height` tall, with a backdrop blur over a translucent background. `base.css` sets `scroll-padding-top` from the same token, so an anchor link never lands under it.

### SkipLink

The first focusable element on the page. Visually hidden until focused, then it sits over the header. This is not optional decoration; without it, keyboard users tab through the whole sidebar on every page load.

### Footer, Breadcrumb, PrevNext

Quiet. `--sz-text-muted` on `--sz-bg`, hairline separators, nothing that competes with the content above them.

## Navigation

### NavLink

```html
<a class="sz-nav-link" href="/cache" aria-current="page">Cache</a>
```

The current page is marked with `aria-current="page"`, and the styling hangs off that attribute rather than off a separate `.active` class. There is one source of truth for which page you are on, and assistive technology reads the same one the eye does.

### Button and IconButton

```html
<button class="sz-button sz-button-primary">Get started</button>
<button class="sz-button">Read the docs</button>
<button class="sz-button sz-button-ghost">Cancel</button>
<button class="sz-icon-button" aria-label="Switch theme">...</button>
```

Three weights and no more. An icon button always carries an `aria-label`, because an SVG with no text is invisible to a screen reader.

### SearchTrigger and SearchDialog

The trigger looks like an input but is a button, since the real search UI is a dialog. The dialog uses the native `<dialog>` element and its `::backdrop`, which gets focus trapping and Escape handling from the platform rather than from a library.

### ThemeToggle and VersionSwitcher

Both write to `localStorage` and both are read back by the pre-paint script in the page head. `.sz-version-banner` is the strip that appears when you are reading a version that is not current.

## Content

### Prose

```html
<div class="sz-prose">
  <p class="sz-lead">One sentence that says what this page is for.</p>
  <p>...</p>
</div>
```

Caps the measure at `--sz-measure` and sets vertical rhythm through `> * + *` rather than through margins on each element type, so adding a new block-level element to the content model does not require a rhythm rule for it.

Code blocks, tables, and figures are allowed past the measure. Text is not.

Headings get a `.sz-heading-anchor`, visible on hover and on `:focus-visible`. The second half of that matters: a hover-only anchor is unreachable by keyboard.

### Callout

```html
<div class="sz-callout sz-callout-warn">
  <span class="sz-callout-icon" aria-hidden="true">!</span>
  <span class="sz-callout-label">Warning</span>
  <div class="sz-callout-body">
    A warning means this will hurt you, not this is interesting.
  </div>
</div>
```

Four variants: `note`, `tip`, `warn`, `danger`. Each sets `--sz-callout-fg` and `--sz-callout-bg` locally and the rest of the component reads those, so a fifth variant would be a two-line change and there will not be one.

Two callouts per page is the limit. That is a content rule, enforced by the docs site's linter rather than by CSS, because CSS cannot count.

### Badge

```html
<span class="sz-badge sz-badge-stable">stable</span>
<span class="sz-badge sz-badge-provisional">provisional</span>
<span class="sz-badge sz-badge-experimental">experimental</span>
<span class="sz-badge sz-badge-standalone">standalone</span>
<span class="sz-badge">since v1.2</span>
```

The first three are the API stability tiers. `standalone` marks a sample that runs without any other mizu package, which is the claim the whole toolkit positioning rests on. A badge with no variant class is the neutral form, used for versions.

### Kbd and Steps

```html
<span class="sz-kbd">Ctrl</span>

<ol class="sz-steps">
  <li><strong>Install it.</strong> <code>go get github.com/go-mizu/mizu/cache</code></li>
  <li><strong>Construct it.</strong> Pass a driver.</li>
</ol>
```

`.sz-steps` numbers itself with a counter and draws a connecting rule between the circles, which stops at the last item.

## Code

### CodeBlock

```html
<div class="sz-code" data-line-numbers>
  <div class="sz-code-header">
    <span class="sz-code-filename">cache.go</span>
    <span class="sz-badge sz-badge-standalone">standalone</span>
    <span class="sz-code-actions">
      <button class="sz-icon-button" aria-label="Copy code">...</button>
    </span>
  </div>
  <pre tabindex="0" aria-label="Go sample, cache.go"><code><span class="line">...</span></code></pre>
</div>
```

Line numbers come from a CSS counter on `::before`, so they are not part of the text and a copy never picks them up. Line states are `highlighted`, `dimmed`, `added`, and `removed`. The two diff states also emit a `+` or `-` through `::before`, so the meaning survives without colour.

`.sz-code` sets `container-type: inline-size`, which lets the header collapse when the block is in a narrow column without knowing anything about the page layout.

The block uses `@layer` normally, but the Shiki bridge at the bottom of `code.css` needs `!important` to win against inline styles that Shiki emits. That is the one documented exception in the Stylelint config.

#### Shiki dual themes

Both themes are compiled into the HTML at build time. Shiki writes the light colour as an inline style and the dark colour as a `--shiki-dark` custom property, and `[data-theme="dark"] .sz-code .shiki span` swaps to it. Switching theme is one attribute change with no re-highlighting, no flash, and no JavaScript on the page.

### CodeTabs

```html
<div class="sz-tabs-list" role="tablist">
  <button class="sz-tab" role="tab" aria-selected="true">Standalone</button>
  <button class="sz-tab" role="tab" aria-selected="false">Wired</button>
</div>
```

Selection styling hangs off `aria-selected`, for the same reason NavLink hangs off `aria-current`.

### Terminal

```html
<div class="sz-terminal">
  <span class="sz-ansi-dim">$</span> mizu verify
  <br><span class="sz-ansi-green">ok</span>  generate  <span class="sz-ansi-dim">0.4s</span>
  <br><span class="sz-ansi-red">FAIL</span> test      <span class="sz-ansi-dim">3.2s</span>
</div>
```

Six ANSI classes: red, green, yellow, cyan, dim, bold. They map to the status hues, and they only apply inside `.sz-terminal` so they cannot be borrowed to colour prose.

Terminal output is recorded from real runs, never typed by hand. That is a docs-site rule but it is the reason this component exists at all.

### Diagnostic

```html
<div class="sz-diagnostic" tabindex="0" aria-label="Diagnostic MZ0421">
<span class="sz-diagnostic-error">error</span>[<span class="sz-diagnostic-code">MZ0421</span>]: relation "Author" was not loaded
 <span class="sz-diagnostic-gutter">--&gt;</span> blog/handler.go:42:14
  <span class="sz-diagnostic-gutter">|</span>
<span class="sz-diagnostic-gutter">42</span> <span class="sz-diagnostic-gutter">|</span>     name := post.Author.Name
  <span class="sz-diagnostic-gutter">|</span>                  <span class="sz-diagnostic-caret">^^^^^^</span> accessed here
  <span class="sz-diagnostic-gutter">=</span> <span class="sz-diagnostic-help">help</span>: eager load it at the query that produced this row
</div>
```

`white-space: pre` and `overflow-x: auto`, never wrapping. A wrapped diagnostic has its carets under the wrong characters, which is worse than a horizontal scrollbar. The container is focusable so that scrollbar is reachable.

The markup is indentation-sensitive, which is why it is written flush left in the source.

### InlineSymbol

`a.sz-symbol` inside a code block. A Go identifier that links to its reference entry. Underlined on hover only, because underlining every identifier in a sample turns a code block into a wall of blue.

## Reference

### SignatureBlock

```html
<div class="sz-signature">
  <code>func (c *Cache) Remember[T any](ctx context.Context, key string, ttl time.Duration, fn func(context.Context) (T, error)) (T, error)</code>
  <span class="sz-signature-meta">
    <span class="sz-badge sz-badge-stable">stable</span>
    <span class="sz-badge">v1.0</span>
  </span>
</div>
```

`white-space: pre`. The generator decides where a long signature wraps, because it knows where the parameter boundaries are. CSS must not re-wrap it mid-type.

### SymbolCard, PackageHeader, ImportPath, ParamTable

The pieces of a generated package page. `.sz-import-path` is the copyable `go get` line at the top of every one.

### Table and BudgetBar

```html
<div class="sz-table-scroll">
  <table class="sz-table">
    <caption>Router dispatch, 400 routes, measured against budget</caption>
    ...
  </table>
</div>
```

Wide tables scroll inside `.sz-table-scroll` rather than forcing the page to scroll. Every table has a caption. Header cells use `scope`.

```html
<div class="sz-budget-bar" data-over="true">
  <div class="sz-budget-fill" style="inline-size: 117%"></div>
</div>
```

`.sz-budget-bar` renders a measured benchmark against its budget. Over budget flips `data-over`, which changes the fill colour and is also the thing a test can assert on.

## Utilities

Nine, and the list is closed.

| Class | Use |
| --- | --- |
| `.sz-sr-only` | Visible to a screen reader, not to the eye |
| `.sz-decorative` | `aria-hidden` companions, icons that repeat adjacent text |
| `.sz-full-bleed` | Escape the measure, for a figure or a marketing band |
| `.sz-stack` | Vertical rhythm on an arbitrary group |
| `.sz-cluster` | Horizontal wrap with a consistent gap |
| `.sz-muted` | `--sz-text-muted` |
| `.sz-mono` | `--sz-font-mono` |
| `.sz-theme-pending` | Set before the theme script runs, cleared after |

If you want a tenth, you probably want a component.

## Adding a component

1. Add the line to `components.txt` first, in the right group, with a class prefix nobody else owns. That line is what gets reviewed.
2. Write the CSS in the file for its group, using semantic tokens only.
3. Add it to `preview/index.html` in both a plain and an awkward state, whatever awkward means for it: a long label, an empty body, three of them in a row.
4. Document the markup shape here.
5. Run `npm run check`.

Step 3 is the one people skip. The preview page is the only place the whole system is visible at once, and a component that is not on it will look wrong the first time someone uses it on a real page.
