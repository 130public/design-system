---
name: onethirty-tokens
description: Build and theme apps with @130public/tokens from the 130public/design-system npm-workspaces monorepo. Use when integrating OneThirty Public tokens into Gatsby, React, Node.js or other web apps; configuring grayscale or blue-purple light/dark themes; styling accessible surfaces, text, actions and heroes; or troubleshooting CSS loading, SSR, typography and package builds.
---

# OneThirty Public token integration

## Establish the installed contract

Inspect the consuming app's framework, global CSS entry, SSR document hook and
installed package version before changing code. Read the installed
`@130public/tokens/tokens.json` for actual primitives and theme roles; do not
invent token names or duplicate its color values in app CSS.

Use these exports:

- `@130public/tokens/css` or `@130public/tokens/tokens.css`: global custom properties.
- `@130public/tokens`: named `tokens` export, ESM/CommonJS and TypeScript declarations.
- `@130public/tokens/tokens.json`: raw `{ primitives, themes }` data.
- `@130public/tokens/skill`: this skill's Markdown file.

Treat the package as data and CSS, not a CSS reset, font loader, React provider
or automatic theme switcher. Import CSS once at the app's global entry, before
app overrides. Do not import CSS into bare Node.js: resolve/read the CSS file or
let the app's bundler handle it.

## Install and build accurately

Check registry availability before suggesting a registry install. Repository
creation does not publish npm packages. For an unpublished checkout, run
`npm ci && npm run build` at the design-system root, then
`npm pack --workspace @130public/tokens`. Install the resulting absolute tarball
path in the app with its own package manager; keep that artifact available in CI.
Use local workspaces only when the package is actually part of the app's
workspace. Do not install the Git repository root as if it were a single package.

For the full brand chrome, separately pack/install `@130public/header` and
`@130public/footer` and load their `/css` exports. Use React 18.2+ or React 19.
The token package itself has no React dependency. Use `npm run test:consumer`
in the design-system checkout to verify packed package interoperability.

## Set the document theme before first paint

Set both attributes on the **html element**, not body or a React wrapper:

```html
<html data-palette="blue-purple" data-mode="light">
```

Choose `data-palette="grayscale"` or `"blue-purple"` and
`data-mode="light"` or `"dark"`. Use the same values during SSR and hydration.
Without both matching attributes, the CSS defaults to grayscale dark;
`prefers-color-scheme` does not switch themes automatically. The four JSON
theme keys are `grayscale-dark`, `grayscale-light`, `blue-purple-dark` and
`blue-purple-light`.

Persist a user-selected theme through the app's existing mechanism. If adding
a browser preference reader, run it only in a client lifecycle or a deliberate
pre-paint bootstrap; never access window, document or localStorage at module
import or during server rendering. Keep any bootstrap compatible with the
app's CSP. Avoid server/client markup disagreements and flashes of the wrong theme.

For Gatsby, import global package CSS in `gatsby-browser.js`:

```js
import "@130public/tokens/css";
import "@130public/header/css";
import "@130public/footer/css";
import "./src/styles/global.css";
```

Set stable document attributes in `gatsby-ssr.js`:

```js
export const onRenderBody = ({ setHtmlAttributes }) => {
  setHtmlAttributes({ "data-palette": "blue-purple", "data-mode": "light" });
};
```

Gatsby extracts those global CSS imports for production HTML. Keep shared
React layout providers consistent between browser and SSR if the app adds
any; the packages themselves need no Gatsby wrapper or browser globals.
For other frameworks, use their global CSS entry and server document API.

## Style with semantic roles

Apply body typography and colors explicitly; tokens alone do not style elements.

```css
body {
  margin: 0;
  background: var(--color-background);
  color: var(--color-text);
  font-family: var(--font-body);
  font-size: var(--font-size-body);
  line-height: var(--line-height-body);
}
.panel {
  padding: var(--space-6);
  background: var(--color-surface);
  border: var(--border-width) solid var(--color-border);
  border-radius: var(--radius);
}
.action {
  min-height: var(--size-target);
  background: var(--color-action);
  color: var(--color-on-action);
}
.action:focus-visible {
  outline: var(--focus-width) solid var(--color-focus);
  outline-offset: var(--focus-offset);
}
.hero {
  background: var(--gradient-hero);
  color: var(--color-hero-text);
}
.hero .action {
  background: var(--color-hero-action);
  color: var(--color-on-hero-action);
}
.hero .action:focus-visible {
  outline-color: var(--color-hero-focus);
}
::selection {
  background: var(--color-selection);
  color: var(--color-on-selection);
}
```

Pair action/selection backgrounds with their `on-*` text roles. Use
`hero-muted`, `hero-action-hover` and `hero-focus` in heroes, rather than
ordinary page roles: the blue-purple light hero has a dark gradient despite
the page being light. Use `text-muted` and `text-subtle` only on suitable
page surfaces. Check actual contrast for any new combinations.

Use reference blue/purple primitives only for deliberate brand accents;
do not replace contrast-adjusted `gradient-hero` with raw brand colors.
Preserve fixed white/black header and black/white footer branding across all
themes. Import their scoped styles rather than recreate global wordmark rules.

Use the spacing, gutter, typography, border, focus and target primitives.
If animating, reference `motion-duration` and `motion-easing`; reduced-motion
CSS sets duration to zero. Do not apply `transition: all`.

## Load fonts without bundling unlicensed assets

Use IBM Plex Mono for content when the app has a licensed font source.
Provide app-owned `@font-face` rules with `font-display: swap`, or retain the
token fallback stack. Do not assume the package downloads or bundles fonts.
Preserve the brand monospace fallback behavior; GT Pressura references do not
grant permission to redistribute font files.

## Verify the consuming app

Run the app's type check and production build, not just its development server.
Render header/footer on the server without browser globals when used.
Confirm CSS is emitted into production output and both html attributes appear
in SSR HTML. Resolve `/css` and `/tokens.json` from the installed package, not
from a sibling source checkout.

Inspect all four themes at desktop and mobile sizes. Verify visible keyboard
focus, 44px minimum link/action targets, hero contrast, fixed brand chrome,
reduced motion and font fallback. Diagnose missing properties by checking the
global CSS import, emitted CSS and html selectors before adding fallback colors.
Report which build/runtime checks actually ran and any remaining uncertainty.
