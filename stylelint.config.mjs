// Stylelint config for Shizuku.
//
// Three of these rules are the design system's actual constitution rather
// than style preferences: the sz- namespace, the ban on literal colours
// outside tokens.css, and the ban on !important. Every override below is an
// exemption to one of those, and each one says why it exists.

const SZ = "^sz-[a-z0-9]+(-[a-z0-9]+)*$";

// Shiki emits these class names into highlighted markup and we do not get to
// rename them. They are the only non-sz classes anywhere in the system.
const SHIKI = "^(sz-[a-z0-9]+(-[a-z0-9]+)*|shiki|line|highlighted|dimmed|added|removed)$";

export default {
  extends: ["stylelint-config-standard"],

  rules: {
    "custom-property-pattern": SZ,
    "selector-class-pattern": SZ,

    // A literal colour outside tokens.css means a value nobody can theme and
    // the contrast checker cannot see.
    "declaration-property-value-disallowed-list": {
      "/^(color|background|background-color|border|border-color|fill|stroke|outline-color)$/":
        ["/^#/", "/^rgb/", "/^hsl/", "/^oklch/"],
    },

    "declaration-no-important": true,

    // The OKLCH values in tokens.css are also parsed by scripts/contrast.mjs,
    // which reads lightness and hue as plain numbers. Percentage lightness
    // and deg hue are equally valid CSS, but they would mean the checker and
    // the stylesheet disagree about the same value's spelling.
    "lightness-notation": null,
    "hue-degree-notation": null,

    // Tokens are grouped into blocks separated by blank lines, which is what
    // makes a 150-line token file readable.
    "custom-property-empty-line-before": null,

    // The layer order in shizuku.css already decides who wins. Specificity
    // ordering within a layer is not a useful signal here.
    "no-descending-specificity": null,
  },

  overrides: [
    {
      // tokens.css is where literal colours are supposed to live, and
      // fonts.css declares metric overrides that look like magic numbers
      // because they are measured from the real faces.
      files: ["css/tokens.css", "css/fonts.css"],
      rules: {
        "declaration-property-value-disallowed-list": null,
      },
    },
    {
      // Shiki writes its colours as inline styles on every span. Beating an
      // inline style needs !important, and there is no other way to switch
      // themes without re-highlighting on the client.
      files: ["css/components/code.css"],
      rules: {
        "declaration-no-important": null,
        "selector-class-pattern": SHIKI,
        "custom-property-pattern": null,
      },
    },
    {
      // [hidden] { display: none !important } exists because a component
      // rule with a display value would otherwise un-hide a hidden element,
      // which is a bug that is very hard to see.
      files: ["css/base.css"],
      rules: {
        "declaration-no-important": null,
        // -webkit-text-size-adjust still has no unprefixed form that iOS
        // Safari honours, and without it a rotated phone rescales body text.
        "property-no-vendor-prefix": [
          true,
          { ignoreProperties: ["text-size-adjust", "-webkit-text-size-adjust"] },
        ],
      },
    },
  ],
};
