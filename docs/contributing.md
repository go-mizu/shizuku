# Contributing to Shizuku

Shizuku is small on purpose. Most contributions to a design system make it bigger, and a design system that keeps getting bigger stops being a system. So the bar here is not "is this good CSS", it is "does the system need this at all".

## Getting set up

```
git clone https://github.com/go-mizu/shizuku
cd shizuku
npm install
npm run check
npm run preview
```

`npm install` only pulls Stylelint. The contrast and registry checks have no dependencies and run on a bare Node, which is deliberate: those two are the checks that must never be skipped because a lockfile went stale.

Open <http://localhost:4321/preview/>. That page is the whole development loop. Edit a file, reload, look at it in both themes.

## The three gates

`npm run check` runs all of them, and CI runs the same command with no extra arguments. There is no check that only exists in CI.

**Contrast.** `node scripts/contrast.mjs` resolves the token graph out of `tokens.css`, converts OKLCH to relative luminance, and checks 27 pairs in each of the two themes. Add `--verbose` to print every ratio, which is what you want while you are adjusting a colour.

When it fails, fix the token, not the table. The table states what the design promises. If the promise itself is wrong, change it in the script, in the comment in `tokens.css`, and in `docs/tokens.md`, all in the same commit, and say in the commit message why the old contract was wrong.

**Lint.** `stylelint "css/**/*.css"`. It enforces the `sz-` namespace on both custom properties and class names, bans literal colours outside `tokens.css` and `fonts.css`, and bans `!important` outside `code.css`. Those exemptions are in `.stylelintrc.json` with a comment each. Adding a third exemption needs a reason in the pull request.

**Registry.** `node scripts/registry.mjs`. Every class must belong to a component in `components.txt`. It also warns about registered components with no CSS yet, which is fine and expected.

## Changing a colour

Change the token. Run `node scripts/contrast.mjs --verbose`. Look at the preview page in both themes.

Do not change a colour by adding an override in a component file. If a component needs a colour that no semantic token provides, that is either a missing semantic token or a sign the component is trying to say something the system does not have a way to say. Both of those are conversations, not patches.

## Adding a component

The process is in [components.md](components.md) and the first step is the important one: the line in `components.txt` comes before the CSS, and that line is what gets reviewed. Once a prefix exists, someone will build under it, so reserving a name is a real decision.

Before you propose one, check whether an existing component with a variant covers it. Four callout variants share one component. Three button weights share one component. The second card is how this goes wrong.

## Style

Write CSS the way the existing files write it. Logical properties (`margin-block-start`, `inline-size`) rather than physical ones. Nesting no deeper than two levels. Selectors that hang off state attributes (`aria-current`, `aria-selected`, `data-over`) rather than off a parallel `.active` class, so the accessible state and the visual state cannot disagree.

Comments explain why, not what. `padding-block: var(--sz-space-2)` does not need a comment. The reason the diagnostic block refuses to wrap does.

Anything that scrolls gets `tabindex="0"` and a label. Anything interactive gets a visible `:focus-visible` ring from `--sz-focus`. Neither of these is negotiable and both are easy to forget.

## Commits and pull requests

One concern per pull request. A colour pass and a new component are two pull requests, because the review questions are completely different.

Commit messages say what changed and why in plain English. If a commit changes a contrast contract, the message says which one and what was wrong with the old value.

Screenshots of both themes on any visual change. The preview page is the right thing to screenshot, because it shows the change in context with everything it sits next to.

## What gets declined

New tokens that duplicate an existing one at a slightly different value.

Utilities. The list is closed at nine.

A theming API. There are two themes and they are both maintained by hand.

Animation on scroll, parallax, or anything that moves without the reader having done something.

A dependency, unless it replaces something that is currently hand-written and demonstrably wrong.

None of these are declined because they are bad ideas in general. They are declined because this system exists to serve one documentation site, and every one of them makes that site slower to change.
