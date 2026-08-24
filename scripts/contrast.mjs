#!/usr/bin/env node
// Checks every semantic token pair in tokens.css against the contrast ratio
// it is documented to meet.
//
// This runs over the token file rather than over screenshots, so a token
// change cannot silently break contrast on a page nobody screenshotted.
// It exits non-zero on the first failure and prints every failure, because
// fixing one at a time is how a colour pass takes an afternoon.
//
//   node scripts/contrast.mjs

import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// Each pair names a foreground token, a background token, and the level the
// token file says it meets. The comments in tokens.css and this table have
// to agree; if you change one, change the other.
const PAIRS = [
  { fg: "--sz-text", bg: "--sz-bg", min: 7, why: "body prose, AAA" },
  { fg: "--sz-text-muted", bg: "--sz-bg", min: 4.5, why: "metadata, AA" },
  { fg: "--sz-text-faint", bg: "--sz-bg", min: 3, why: "line numbers, decorative" },
  { fg: "--sz-text", bg: "--sz-bg-subtle", min: 7, why: "prose on a sidebar" },
  { fg: "--sz-text", bg: "--sz-bg-code", min: 7, why: "prose on a code surface" },
  { fg: "--sz-text-muted", bg: "--sz-bg-subtle", min: 4.5, why: "table header" },
  { fg: "--sz-accent", bg: "--sz-bg", min: 4.5, why: "links, AA" },
  { fg: "--sz-accent", bg: "--sz-bg-subtle", min: 4.5, why: "links in a sidebar" },
  { fg: "--sz-accent-hover", bg: "--sz-bg", min: 4.5, why: "hovered links" },
  { fg: "--sz-accent-contrast", bg: "--sz-accent", min: 4.5, why: "primary button label" },
  { fg: "--sz-focus", bg: "--sz-bg", min: 3, why: "focus ring against the page" },
  { fg: "--sz-border-strong", bg: "--sz-bg", min: 3, why: "input borders, 2.2 AA" },
  { fg: "--sz-note-fg", bg: "--sz-note-bg", min: 4.5, why: "note callout" },
  { fg: "--sz-tip-fg", bg: "--sz-tip-bg", min: 4.5, why: "tip callout" },
  { fg: "--sz-warn-fg", bg: "--sz-warn-bg", min: 4.5, why: "warning callout" },
  { fg: "--sz-danger-fg", bg: "--sz-danger-bg", min: 4.5, why: "danger callout" },
  { fg: "--sz-note-fg", bg: "--sz-bg", min: 4.5, why: "note text on the page" },
  { fg: "--sz-danger-fg", bg: "--sz-bg-code", min: 4.5, why: "diagnostic errors" },
  { fg: "--sz-warn-fg", bg: "--sz-bg-code", min: 4.5, why: "diagnostic warnings" },
  { fg: "--sz-tip-fg", bg: "--sz-bg-code", min: 4.5, why: "diagnostic help lines" },
];

// The focus ring is drawn with an outline offset, so the colour next to it
// is always the surface the element sits on rather than the element's own
// fill. Those are the surfaces it has to read against.
const FOCUS_SURFACES = [
  "--sz-bg",
  "--sz-bg-subtle",
  "--sz-surface",
  "--sz-note-bg",
  "--sz-tip-bg",
  "--sz-warn-bg",
  "--sz-danger-bg",
];

const THEMES = ["light", "dark"];

function parseTokens(css) {
  // Two blocks: :root for light, [data-theme="dark"] for the dark overrides.
  // The dark block only overrides the semantic layer, so it inherits every
  // ramp value from light, which is exactly how the cascade resolves it.
  const light = {};
  const dark = {};

  const rootBody = extractBlock(css, ":root {");
  const darkBody = extractBlock(css, '[data-theme="dark"] {');

  for (const [name, value] of declarations(rootBody)) light[name] = value;
  Object.assign(dark, light);
  for (const [name, value] of declarations(darkBody)) dark[name] = value;

  return { light, dark };
}

function extractBlock(css, opener) {
  const start = css.indexOf(opener);
  if (start === -1) throw new Error(`tokens.css has no ${opener} block`);
  let depth = 0;
  let i = start + opener.length - 1;
  for (; i < css.length; i++) {
    if (css[i] === "{") depth++;
    else if (css[i] === "}") {
      depth--;
      if (depth === 0) break;
    }
  }
  return css.slice(start + opener.length, i);
}

function* declarations(body) {
  const re = /(--sz-[\w-]+)\s*:\s*([^;]+);/g;
  let m;
  while ((m = re.exec(body)) !== null) yield [m[1], m[2].trim()];
}

function resolve(tokens, name, seen = new Set()) {
  if (seen.has(name)) throw new Error(`token cycle through ${name}`);
  seen.add(name);
  const raw = tokens[name];
  if (raw === undefined) throw new Error(`undefined token ${name}`);
  const ref = raw.match(/^var\((--sz-[\w-]+)\)$/);
  if (ref) return resolve(tokens, ref[1], seen);
  return raw;
}

// OKLCH to linear sRGB, then to relative luminance. The intermediate step
// is Oklab, then LMS, then linear RGB. This is the reference conversion,
// written out rather than pulled from a dependency so the check has none.
function oklchToLinearRgb(L, C, hDeg) {
  const h = (hDeg * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);

  const l = L + 0.3963377774 * a + 0.2158037573 * b;
  const m = L - 0.1055613458 * a - 0.0638541728 * b;
  const s = L - 0.0894841775 * a - 1.291485548 * b;

  const l3 = l * l * l;
  const m3 = m * m * m;
  const s3 = s * s * s;

  return [
    4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3,
    -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3,
    -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3,
  ];
}

function parseColor(value) {
  const oklch = value.match(
    /^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*[\d.]+%?)?\s*\)$/,
  );
  if (oklch) {
    return oklchToLinearRgb(
      Number(oklch[1]),
      Number(oklch[2]),
      Number(oklch[3]),
    );
  }
  const hex = value.match(/^#([0-9a-f]{6})$/i);
  if (hex) {
    const n = parseInt(hex[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
      const v = c / 255;
      return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
  }
  throw new Error(`cannot parse colour ${value}`);
}

function luminance(value) {
  const [r, g, b] = parseColor(value).map((c) => Math.max(0, Math.min(1, c)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(fg, bg) {
  const a = luminance(fg);
  const b = luminance(bg);
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}

const css = await readFile(join(root, "css/tokens.css"), "utf8");
const themes = parseTokens(css);

const failures = [];
const checked = [];

for (const theme of THEMES) {
  const tokens = themes[theme];

  const pairs = [
    ...PAIRS,
    ...FOCUS_SURFACES.map((bg) => ({
      fg: "--sz-focus",
      bg,
      min: 3,
      why: "focus ring against the element it surrounds",
    })),
  ];

  for (const pair of pairs) {
    const got = ratio(resolve(tokens, pair.fg), resolve(tokens, pair.bg));
    const row = { theme, ...pair, got: got.toFixed(2) };
    checked.push(row);
    if (got < pair.min) failures.push(row);
  }
}

const label = (r) => `${r.theme.padEnd(5)} ${r.fg} on ${r.bg}`;

if (process.argv.includes("--verbose")) {
  for (const r of checked) {
    console.log(`  ${r.got.padStart(6)}:1  needs ${String(r.min).padStart(4)}  ${label(r)}`);
  }
}

if (failures.length > 0) {
  console.error(`\ncontrast: ${failures.length} of ${checked.length} pairs fail\n`);
  for (const r of failures) {
    console.error(`  ${label(r)}`);
    console.error(`    got ${r.got}:1, needs ${r.min}:1  (${r.why})`);
  }
  console.error(
    "\nFix the token, not the table. If the ratio in the table is wrong,\n" +
      "change it here and in the comment in css/tokens.css at the same time.\n",
  );
  process.exit(1);
}

console.log(`contrast: ${checked.length} token pairs pass across ${THEMES.length} themes`);
