import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const temporary = mkdtempSync(join(tmpdir(), "onethirty-consumer-"));
const run = (command, args, cwd = temporary) =>
  execFileSync(command, args, { cwd, encoding: "utf8", timeout: 180_000, stdio: "pipe" });

try {
  const tarballs = ["tokens", "header", "footer"].map((name) => {
    const [packed] = JSON.parse(run("npm", [
      "pack", "--workspace", `@130public/${name}`,
      "--json", "--pack-destination", temporary
    ], root));
    const files = packed.files.map((file) => file.path);
    for (const path of ["dist/index.js", "dist/index.cjs", "dist/index.d.ts", "dist/index.d.cts"]) {
      assert.ok(files.includes(path), `${name} missing ${path}`);
    }
    assert.ok(files.includes(name === "tokens" ? "dist/tokens.css" : `src/${name}.css`));
    if (name === "tokens") {
      assert.ok(files.includes("src/tokens.json"));
      assert.ok(files.includes("dist/skill/SKILL.md"));
    }
    assert.ok(files.every((path) => !/\.(woff2?|ttf|otf|tgz)$/.test(path)));
    return join(temporary, packed.filename);
  });
  writeFileSync(join(temporary, "package.json"), JSON.stringify({ private: true, type: "module" }));

  writeFileSync(join(temporary, "consumer.mjs"), `
    import assert from "node:assert/strict";
    import { createRequire } from "node:module";
    import { readFileSync } from "node:fs";
    import React from "react";
    import { renderToStaticMarkup } from "react-dom/server";
    import { Header } from "@130public/header";
    import { Footer } from "@130public/footer";
    import { tokens } from "@130public/tokens";
    import raw from "@130public/tokens/tokens.json" with { type: "json" };
    const require = createRequire(import.meta.url);
    assert.equal(typeof window, "undefined");
    assert.equal(typeof document, "undefined");
    assert.deepEqual(tokens, raw);
    for (const name of ["header", "footer"]) {
      const esm = name === "header" ? Header : Footer;
      const cjs = require("@130public/" + name)[name === "header" ? "Header" : "Footer"];
      assert.equal(renderToStaticMarkup(React.createElement(esm)),
        renderToStaticMarkup(React.createElement(cjs)));
      assert.ok(readFileSync(require.resolve("@130public/" + name + "/css"), "utf8").length);
    }
    assert.deepEqual(require("@130public/tokens").tokens, tokens);
    assert.deepEqual(require("@130public/tokens/tokens.json"), tokens);
    assert.ok(readFileSync(require.resolve("@130public/tokens/css"), "utf8").includes("--gradient-hero"));
    assert.ok(readFileSync(require.resolve("@130public/tokens/skill"), "utf8").includes("name: onethirty-tokens"));
  `);
  const fixture = `
    import { createElement } from "react";
    import { Header, type HeaderProps } from "@130public/header";
    import { Footer, type FooterProps } from "@130public/footer";
    import { tokens, type ThemeName } from "@130public/tokens";
    const theme: ThemeName = "blue-purple-light";
    const header: HeaderProps = { homeUrl: "/", id: "brand", style: { margin: 0 }, linkProps: { "aria-label": "Home" } };
    const footer: FooterProps = { endUrl: "/end", creditProps: { target: "_self" } };
    createElement(Header, header);
    createElement(Footer, footer);
    const color: string = tokens.themes[theme]["color-background"];
    // @ts-expect-error: unsupported theme names must not compile
    const invalid: ThemeName = "blue-light";
    // @ts-expect-error: fixed branding does not accept children
    createElement(Header, { children: "Wrong logo" });
  `;
  writeFileSync(join(temporary, "consumer.mts"), fixture);
  writeFileSync(join(temporary, "consumer.cts"), fixture);
  for (const version of ["18", "19"]) {
    run("npm", [
      "install", "--no-audit", "--no-fund", "--ignore-scripts", ...tarballs,
      `react@${version}`, `react-dom@${version}`, `@types/react@${version}`,
      `@types/react-dom@${version}`, "typescript@^5"
    ]);
    run("node", ["consumer.mjs"]);
    run(join(temporary, "node_modules", ".bin", "tsc"), [
      "--noEmit", "--strict", "--skipLibCheck", "--module", "NodeNext",
      "--moduleResolution", "NodeNext", "--target", "ES2020",
      "consumer.mts", "consumer.cts"
    ]);
    console.log(`Packed consumer passed: React ${version}, ESM/CJS, SSR, types, CSS/JSON and skill exports`);
  }
} catch (error) {
  if (error.stdout) process.stderr.write(error.stdout);
  if (error.stderr) process.stderr.write(error.stderr);
  throw error;
} finally {
  rmSync(temporary, { recursive: true, force: true });
}
