import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const root = new URL("../packages/tokens/", import.meta.url);
const tokens = JSON.parse(readFileSync(new URL("src/tokens.json", root), "utf8"));
const declarations = (values) => Object.entries(values).map(([key, value]) =>
  `  ${key === "color-scheme" ? key : `--${key}`}: ${value};`
).join("\n");

let css = `:root {\n${declarations({
  ...tokens.primitives, ...tokens.themes["grayscale-dark"]
})}\n}\n`;
for (const [name, theme] of Object.entries(tokens.themes)) {
  const mode = name.endsWith("-dark") ? "dark" : "light";
  const palette = name.slice(0, -(mode.length + 1));
  css += `\n:root[data-palette="${palette}"][data-mode="${mode}"] {\n${declarations(theme)}\n}\n`;
}
css += "\n@media (prefers-reduced-motion: reduce) {\n  :root {\n    --motion-duration: 0ms;\n  }\n}\n";
writeFileSync(new URL("dist/tokens.css", root), css);
mkdirSync(new URL("dist/skill/", root), { recursive: true });
copyFileSync(
  new URL("../.github/skills/onethirty-tokens/SKILL.md", import.meta.url),
  new URL("dist/skill/SKILL.md", root)
);
