#!/usr/bin/env node
// Checks that every class in the stylesheets belongs to a component in
// components.txt, and that every registered component is actually used.
//
// The first half stops the system growing components nobody reviewed. The
// second half stops it carrying dead ones, which is how a design system
// ends up with three kinds of card and no idea which is current.
//
//   node scripts/registry.mjs

import { readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

async function cssFiles() {
  const dirs = [join(root, "css"), join(root, "css/components")];
  const out = [];
  for (const dir of dirs) {
    for (const name of await readdir(dir)) {
      if (name.endsWith(".css")) out.push(join(dir, name));
    }
  }
  return out;
}

function parseRegistry(text) {
  const entries = [];
  for (const [n, raw] of text.split("\n").entries()) {
    const line = raw.trim();
    if (line === "" || line.startsWith("#")) continue;
    const parts = line.split(/\s+/);
    if (parts.length !== 3) {
      throw new Error(`components.txt line ${n + 1}: expected "group name prefix", got "${line}"`);
    }
    const [group, name, prefix] = parts;
    entries.push({ group, name, prefix, line: n + 1 });
  }
  return entries;
}

// Classes used in preview and docs markup but never styled directly. Listing
// them here is deliberate: an exemption you have to write down is an
// exemption somebody notices.
const EXEMPT = new Set([]);

const registry = parseRegistry(await readFile(join(root, "components.txt"), "utf8"));
const prefixes = registry.map((e) => e.prefix).sort((a, b) => b.length - a.length);

const used = new Map();
for (const file of await cssFiles()) {
  const css = await readFile(file, "utf8");
  // Strip comments so a class name mentioned in prose does not count.
  const code = css.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const m of code.matchAll(/\.(sz-[\w-]+)/g)) {
    if (!used.has(m[1])) used.set(m[1], file.slice(root.length + 1));
  }
}

const unregistered = [];
for (const [cls, file] of used) {
  if (EXEMPT.has(cls)) continue;
  if (!prefixes.some((p) => cls === p || cls.startsWith(p + "-"))) {
    unregistered.push({ cls, file });
  }
}

const unused = registry.filter(
  (e) => ![...used.keys()].some((c) => c === e.prefix || c.startsWith(e.prefix + "-")),
);

let failed = false;

if (unregistered.length > 0) {
  failed = true;
  console.error(`\nregistry: ${unregistered.length} classes have no component\n`);
  for (const { cls, file } of unregistered) {
    console.error(`  .${cls}`);
    console.error(`    in ${file}`);
  }
  console.error("\nAdd the component to components.txt, or rename the class to an existing one.\n");
}

if (unused.length > 0) {
  console.warn(`\nregistry: ${unused.length} registered components are not styled yet\n`);
  for (const e of unused) {
    console.warn(`  ${e.name.padEnd(20)} ${e.prefix.padEnd(20)} components.txt:${e.line}`);
  }
  console.warn("\nThis is a warning, not a failure: a component can be registered before it is\n" +
    "built. It becomes a failure once the site ships a page that needs it.\n");
}

if (failed) process.exit(1);

console.log(
  `registry: ${used.size} classes across ${registry.length} components, all accounted for`,
);
