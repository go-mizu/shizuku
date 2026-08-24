# Notes for coding agents

This file is for AI coding agents working in this repository.
Humans should read [docs/contributing.md](docs/contributing.md) instead, which covers the same ground in the order a person needs it.

If something below contradicts what you find in the code, the code wins and the contradiction is worth reporting as an issue.

## What this repository is

Shizuku (雫, droplet), the design system behind go-mizu.dev.
Plain CSS with design tokens, no build step, no framework, and no theming API.

It is small on purpose.
Most contributions to a design system make it bigger, and a design system that keeps getting bigger stops being a system.
So the question is not whether something is good CSS, it is whether the system needs it at all.

## Commands

```bash
npm install                    # only pulls Stylelint
npm run check                  # all three gates, which is exactly what CI runs
npm run check:contrast         # node scripts/contrast.mjs, add --verbose while adjusting a colour
npm run check:lint
npm run check:registry
npm run preview                # then open http://localhost:4321/preview/
```

The contrast and registry checks have no dependencies and run on a bare Node, because those two must never be skipped over a stale lockfile.

`preview/index.html` is the whole development loop.
Edit a file, reload, look at it in both themes.

## Rules that are enforced rather than suggested

These fail `npm run check`, so breaking one produces a red run rather than a review comment.

- **The `sz-` namespace** on every custom property and every class name.
- **No literal colours** outside `css/tokens.css` and `css/fonts.css`.
- **No `!important`** outside `css/components/code.css`.
- **Every class belongs to a component in `components.txt`.** The registry line comes before the CSS, and that line is what gets reviewed.
- **Contrast holds.** 27 pairs in each of the two themes. When it fails, fix the token rather than the table, because the table is what the design promises.

## Conventions that are not enforced but are still expected

- Logical properties, `margin-block-start` and `inline-size`, rather than physical ones.
- Nesting no deeper than two levels.
- Selectors hang off state attributes, `aria-current`, `aria-selected`, `data-over`, rather than a parallel `.active` class, so the accessible state and the visual state cannot disagree.
- Comments explain why, not what.
- Anything that scrolls gets `tabindex="0"` and a label. Anything interactive gets a visible `:focus-visible` ring from `--sz-focus`.
- Nothing moves under `prefers-reduced-motion`.

## Prose style, including in comments and commit messages

- Plain English. Short sentences.
- No em dashes.
- No horizontal rules.
- One sentence per line in markdown source, so that diffs are readable.
- Do not use: simply, just, easy, obviously, trivially, of course, magic, blazingly fast, powerful, robust, seamless, elegant, delightful, leverage, utilize.

## How work is tracked

Shizuku exists to serve go-mizu.dev, so it has no roadmap of its own.
Its planned work is on the site checklist, the issue in go-mizu/mizu carrying both `tracking` and `milestone/site`, [issue #12](https://github.com/go-mizu/mizu/issues/12).

A pull request that finishes an item says so in its description:

```
Checklist: site-11
```

On merge, the box is ticked there and a comment lands in that thread.
Naming an identifier that does not exist fails the workflow, on purpose.

Pull request titles are conventional commits, and a bot derives the type, area, size, and milestone labels.
Do not add those labels by hand.
The bot is `tools/milestonebot` in go-mizu/mizu, checked out by the workflows here rather than copied in.

## Things that will waste your time if you do not know them

**A variant usually beats a new component.**
Four callout variants share one component and three button weights share one component.
The second card is how this goes wrong.

**A colour is never overridden in a component file.**
If a component needs a colour no semantic token provides, that is either a missing token or a sign the component is trying to say something the system has no way to say.
Both are conversations rather than patches.

**The utility list is closed at nine.**
This is not a utility framework and it is not going to become one.

## Repositories

| Repository | What is in it |
|---|---|
| [go-mizu/mizu](https://github.com/go-mizu/mizu) | The toolkit, the CLI, and the roadmap |
| [go-mizu/docs](https://github.com/go-mizu/docs) | go-mizu.dev, built from this system |
| [go-mizu/shizuku](https://github.com/go-mizu/shizuku) | This design system |
