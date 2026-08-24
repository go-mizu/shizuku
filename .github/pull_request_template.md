<!--
Title: use the conventional-commit shape, for example

  feat(components): add the callout
  fix(tokens): correct the contrast on the muted foreground
  docs: describe when not to use the badge
  refactor(components)!: rename .sz-card__body

Prefixes: feat, fix, docs, perf, refactor, test, build, ci, chore, sec, revert.
An exclamation mark before the colon marks a breaking change, which here means
a class name, a token name, or a markup contract.

A bot reads the title, the paths you touched, and the size, and applies the
type, area, size, and milestone labels. You do not need to add them by hand.
-->

## What this does

<!-- One paragraph. What changes for somebody using the system, not what you
edited. If nothing changes for them, say what changes for whoever maintains it. -->

## Why

<!-- Link the issue if there is one. If there is not, the reason goes here. -->

## How it was checked

<!-- Delete what does not apply, and say what you actually ran. -->

- [ ] `npm run check` passes, so contrast, lint, and the registry all agree
- [ ] `preview/index.html` shows the change, in both colour schemes
- [ ] Keyboard focus is visible and the tab order still makes sense
- [ ] Nothing moves when `prefers-reduced-motion` is set
- [ ] A new class name is in `components.txt` and on its documentation page

## What it costs

<!-- Every change costs something: bytes on every page that loads the sheet, a
class name that now has to keep working, a token other components depend on.
Name it. "Nothing" is a valid answer when it is true. -->

Checklist:

<!--
If this finishes an item on the site checklist, put its identifier on the line
above, like this:

  Checklist: site-11

The site checklist is the issue in go-mizu/mizu carrying `tracking` and
`milestone/site`. Several items are comma separated. When this merges, the box
is ticked there and a comment goes on that issue. Leave the line empty or
delete it if this change is not a checklist item, which is the normal case.
-->
