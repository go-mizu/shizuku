# Fonts

The font files are not in this repository yet. `css/fonts.css` expects three:

| File | Face |
| --- | --- |
| `inter-latin.woff2` | Inter Variable, weights 100 to 900 |
| `jetbrains-mono-latin.woff2` | JetBrains Mono, 400 |
| `jetbrains-mono-latin-bold.woff2` | JetBrains Mono, 700 |

Until they are added, both faces fall back to `system-ui` and `ui-monospace` through the metric-matched fallbacks declared in `fonts.css`. The site is fully usable in that state, which is the point of declaring the fallbacks with `size-adjust` and the ascent and descent overrides: nothing shifts when the real faces land.

## Adding them

Both faces are licensed under the SIL Open Font License. Download the upstream releases, subset them to the Latin range that `fonts.css` declares in its `unicode-range`, and convert to WOFF2:

```
pyftsubset Inter-Variable.ttf \
  --output-file=inter-latin.woff2 \
  --flavor=woff2 \
  --layout-features='kern,liga,calt,tnum,ss01,ss02,cv05,cv11' \
  --unicodes="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2212,U+2215"
```

The `unicode-range` in `fonts.css` and the `--unicodes` argument here have to match. If they drift, the browser downloads a file that does not contain the characters it wanted.

Keep the OFL licence text alongside the files when you add them.

## Why self-hosted

A third-party font host is a third-party request on every page load, a second DNS lookup, and a party that learns who reads the documentation. None of that buys anything a 30KB file in this directory does not.
