# OneThirty Public design system

An npm-workspaces monorepo for Gatsby, React and Node.js consumers.

| Package | Exports |
| --- | --- |
| `@130public/tokens` | ESM/CommonJS `tokens`, TypeScript types, `/css` (`/tokens.css` alias), `/tokens.json`, `/skill` |
| `@130public/header` | ESM/CommonJS `Header`, TypeScript `HeaderProps`, `/css` (`/header.css` alias) |
| `@130public/footer` | ESM/CommonJS `Footer`, TypeScript `FooterProps`, `/css` (`/footer.css` alias) |

The header shows the ONETHIRTY PUBLIC boxed home link without navigation.
The footer shows THE END linked to the colophon plus a `130public.net` credit.
Both retain fixed black/white branding independently of the page theme.
React is a peer dependency of header/footer (`^18.2.0 || ^19.0.0`).
Tokens do not depend on React. Components do not access browser globals and
do not import CSS automatically.

## Build and install before npm publication

These packages are **not published to the npm registry**. Use Node.js 22+
and npm 10+ to develop the monorepo:

```sh
npm ci
npm run build
npm test
npm run test:consumer
npm pack --workspace @130public/tokens
npm pack --workspace @130public/header
npm pack --workspace @130public/footer
```

In another app, install the three generated tarballs by actual absolute path:

```sh
npm install /absolute/path/design-system/130public-tokens-0.1.0.tgz \
  /absolute/path/design-system/130public-header-0.1.0.tgz \
  /absolute/path/design-system/130public-footer-0.1.0.tgz
```

Keep tarballs in an artifact store or checked-in vendor directory when CI
needs to repeat installation; machine-local paths alone are not portable.
Alternatively, put these packages into the consuming app's npm workspace,
build them there and declare `0.1.0` dependencies so npm links local workspaces.
Do not install this repository's private root as a single package.
`prepack` builds each package from the monorepo; only distributable files are
included. Build dependencies are not required by installed consumers.

## Gatsby

Import global styles in `gatsby-browser.js` (Gatsby extracts them for
production HTML):

```js
import "@130public/tokens/css";
import "@130public/header/css";
import "@130public/footer/css";
import "./src/styles/global.css";
```

Set the initial document theme in `gatsby-ssr.js`:

```js
export const onRenderBody = ({ setHtmlAttributes }) => {
  setHtmlAttributes({ "data-palette": "blue-purple", "data-mode": "light" });
};
```

Use the components in a shared layout:

```jsx
import { Header } from "@130public/header";
import { Footer } from "@130public/footer";

export default function Layout({ children }) {
  return <><Header /><main>{children}</main><Footer /></>;
}
```

Keep any app-owned layout/provider wrapping consistent between
`gatsby-browser` and `gatsby-ssr`. No Gatsby dependency or theme provider is
required by these packages. If adding theme persistence, avoid browser
globals at import time or server render and keep SSR/hydration values consistent.

## Other React and Node.js apps

Import the same CSS in the framework's global CSS entry and render the same
components. Use the framework's server document hook to set html attributes.
Root element props (`id`, `style`, `className`, ARIA/data attributes and event
handlers) are forwarded; `children` is intentionally excluded to preserve
branding. Link attributes are supplied separately:

```jsx
<Header homeUrl="/" className="app-header"
  linkProps={{ "aria-label": "Home", title: "OneThirty Public" }} />
<Footer endUrl="/colophon" homeUrl="/"
  linkProps={{ "aria-label": "Colophon" }}
  creditProps={{ title: "Site home" }} />
```

Default URLs are `https://130public.net/` and
`https://130public.net/the-end/`. Link class names are merged with package
classes. The rendered anchors are ordinary links, not Gatsby routing components.

For Node-only tooling:

```js
import { tokens } from "@130public/tokens";
// CommonJS: const { tokens } = require("@130public/tokens");
console.log(tokens.themes["grayscale-dark"]["color-background"]);
```

Raw JSON is available through `require("@130public/tokens/tokens.json")`,
or an ESM JSON import with the runtime's required import attributes.
Resolve/read CSS files with Node APIs; bare Node does not execute CSS imports.

## Themes and typography

Set both `data-palette` (`grayscale` or `blue-purple`) and `data-mode`
(`light` or `dark`) on **html**. The default is grayscale dark; there is no
automatic system-preference switching. JSON contains `{ primitives, themes }`
with the four palette-mode theme keys. CSS contains the corresponding
`--color-*` roles, `--gradient-hero`, `--shadow-panel` and shared typography,
spacing, focus, target and motion properties. The source of truth is
`packages/tokens/src/tokens.json`; the build generates CSS from it.

Tokens define values, not global resets or element styles. Apply them explicitly:

```css
body {
  margin: 0;
  background: var(--color-background);
  color: var(--color-text);
  font-family: var(--font-body);
  font-size: var(--font-size-body);
  line-height: var(--line-height-body);
}
.hero {
  background: var(--gradient-hero);
  color: var(--color-hero-text);
}
.hero-button {
  min-height: var(--size-target);
  background: var(--color-hero-action);
  color: var(--color-on-hero-action);
}
.hero-button:focus-visible {
  outline: var(--focus-width) solid var(--color-hero-focus);
  outline-offset: var(--focus-offset);
}
```

Pair action/selection backgrounds with their `on-*` roles. Use hero-specific
text/action/focus roles on hero gradients, especially in blue-purple light.
Its gradient uses a contrast-adjusted blue instead of the raw brand-blue
primitive. Reduced-motion preferences set `--motion-duration` to `0ms`.
Header/footer styles are scoped; they do not reset consumer elements.

Content typography references IBM Plex Mono with Input Mono, SF Mono,
Consolas and monospace fallbacks. Brand typography retains its system-monospace
stack. GT Pressura/GT Pressura Mono are optional reference stacks only.
No font files are bundled or fetched; load fonts through an app-owned,
appropriately licensed source with `font-display: swap`.

## Token integration skill

The reusable skill is [.github/skills/onethirty-tokens/SKILL.md](.github/skills/onethirty-tokens/SKILL.md).
It guides consuming agents through package installation, global CSS,
SSR-safe themes, semantic color pairing, fonts and production verification.
Copy its directory into a consuming project's `.github/skills/`, or install
the packaged copy after installing `@130public/tokens`:

```sh
mkdir -p .github/skills/onethirty-tokens
node -e 'const fs = require("node:fs"); fs.copyFileSync(require.resolve("@130public/tokens/skill"), ".github/skills/onethirty-tokens/SKILL.md")'
```

Agents do not automatically discover skills inside npm dependencies.
Install it explicitly and invoke `onethirty-tokens` where supported.
Other agent tools may require their own skill-directory location.

## Checks and licensing

`npm test` checks theme roles, generated CSS, scoped brand styles and React
server rendering. `npm run test:consumer` packs all three packages, installs
them in an isolated temporary app, checks ESM/CommonJS, server rendering,
TypeScript and CSS/JSON/skill resolution with React 18 and 19, then cleans up.
The consumer check uses npm registry access for its React/type-check matrix.

No license has been selected. Public source visibility is not a license grant;
obtain permission before redistribution or reuse requiring a license.
No registry publication is performed by these scripts.
