import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Header } from "@130public/header";
import { Footer } from "@130public/footer";
import { tokens } from "@130public/tokens";

const require = createRequire(import.meta.url);

test("All four themes expose the same semantic roles and preserve source gradients", () => {
  assert.deepEqual(Object.keys(tokens.themes).sort(), [
    "blue-purple-dark", "blue-purple-light", "grayscale-dark", "grayscale-light"
  ]);
  const roles = Object.keys(tokens.themes["grayscale-dark"]).sort();
  assert.deepEqual(roles, [
    "color-action", "color-action-hover", "color-background", "color-border",
    "color-border-strong", "color-focus", "color-hero-action",
    "color-hero-action-hover", "color-hero-focus", "color-hero-muted",
    "color-hero-text", "color-link", "color-link-hover", "color-on-action",
    "color-on-hero-action", "color-on-selection", "color-scheme", "color-selection",
    "color-surface", "color-surface-active", "color-surface-raised",
    "color-text", "color-text-muted", "color-text-subtle", "gradient-hero", "shadow-panel"
  ].sort());
  for (const theme of Object.values(tokens.themes)) {
    assert.deepEqual(Object.keys(theme).sort(), roles);
    for (const [name, value] of Object.entries(theme)) {
      if (name.startsWith("color-") && name !== "color-scheme") {
        assert.match(value, /^#[0-9a-f]{3,8}$/);
      }
    }
  }
  assert.equal(tokens.themes["blue-purple-light"]["gradient-hero"],
    "linear-gradient(145deg, #1b62c7, #6219ee)");
  assert.equal(tokens.primitives["color-brand-blue"], "#227bf9");
});

test("Generated CSS preserves every theme declaration from the JSON export", () => {
  const css = readFileSync(require.resolve("@130public/tokens/css"), "utf8");
  for (const [name, theme] of Object.entries(tokens.themes)) {
    const mode = name.endsWith("-dark") ? "dark" : "light";
    const palette = name.slice(0, -(mode.length + 1));
    const selector = `:root[data-palette="${palette}"][data-mode="${mode}"]`;
    const block = css.slice(css.indexOf(selector)).split("}")[0];
    for (const [key, value] of Object.entries(theme)) {
      assert.ok(block.includes(`${key === "color-scheme" ? key : `--${key}`}: ${value};`));
    }
  }
});

test("Theme text and action pairs meet normal-text contrast on their intended backgrounds", () => {
  const luminance = (hex) => {
    const expanded = hex.length === 4 ? hex.slice(1).split("").map((c) => c + c).join("") : hex.slice(1);
    const channels = [0, 2, 4].map((offset) => parseInt(expanded.slice(offset, offset + 2), 16) / 255)
      .map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
    return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  };
  const contrast = (a, b) => {
    const light = luminance(a);
    const dark = luminance(b);
    return (Math.max(light, dark) + 0.05) / (Math.min(light, dark) + 0.05);
  };
  for (const [name, theme] of Object.entries(tokens.themes)) {
    for (const role of ["text", "text-muted", "text-subtle", "link"]) {
      for (const background of ["background", "surface"]) {
        assert.ok(contrast(theme[`color-${role}`], theme[`color-${background}`]) >= 4.5,
          `${name} ${role} on ${background}`);
      }
    }
    for (const action of ["action", "action-hover"]) {
      assert.ok(contrast(theme["color-on-action"], theme[`color-${action}`]) >= 4.5, `${name} ${action}`);
    }
    assert.ok(contrast(theme["color-on-selection"], theme["color-selection"]) >= 4.5, `${name} selection`);
    const endpoints = theme["gradient-hero"].match(/#[0-9a-f]{3,8}/g);
    for (const background of endpoints) {
      assert.ok(contrast(theme["color-hero-text"], background) >= 4.5, `${name} hero text`);
      assert.ok(contrast(theme["color-hero-muted"], background) >= 4.5, `${name} hero muted`);
    }
  }
});

test("Token CSS has grayscale dark defaults and explicit palette and mode selectors", () => {
  const css = readFileSync(require.resolve("@130public/tokens/css"), "utf8");
  assert.match(css, /^:root \{/);
  assert.match(css, /--color-background: #111;/);
  for (const palette of ["grayscale", "blue-purple"]) {
    for (const mode of ["light", "dark"]) {
      assert.ok(css.includes(`:root[data-palette="${palette}"][data-mode="${mode}"]`));
    }
  }
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /--motion-duration: 0ms/);
});

test("Header renders accessible default branding without browser globals or navigation", () => {
  assert.equal(typeof globalThis.window, "undefined");
  const html = renderToStaticMarkup(React.createElement(Header));
  assert.match(html, /<header/);
  assert.match(html, /href="https:\/\/130public.net\/"/);
  assert.match(html, /aria-label="OneThirty Public home"/);
  assert.match(html, /<span>ONETHIRTY<\/span><span>PUBLIC<\/span>/);
  assert.doesNotMatch(html, /<nav/);
});

test("Header forwards caller attributes and supports a customized home link", () => {
  const html = renderToStaticMarkup(React.createElement(Header, {
    id: "brand", className: "custom", style: { marginTop: 4 },
    homeUrl: "/home", linkProps: { "aria-label": "Custom home", target: "_self" }
  }));
  assert.match(html, /id="brand"/);
  assert.match(html, /class="onethirty-header custom"/);
  assert.match(html, /margin-top:4px/);
  assert.match(html, /href="\/home"/);
  assert.match(html, /aria-label="Custom home"/);
});

test("Footer renders the colophon link and credit with overridable URLs", () => {
  const html = renderToStaticMarkup(React.createElement(Footer, {
    endUrl: "/end", homeUrl: "/home", className: "custom",
    creditProps: { title: "Site home" }
  }));
  assert.match(html, /<footer/);
  assert.match(html, /href="\/end"/);
  assert.match(html, /<span>THE<\/span><span>END<\/span>/);
  assert.match(html, /href="\/home"/);
  assert.match(html, /title="Site home"/);
  assert.match(html, /130public.net/);
  assert.match(html, /aria-hidden="true"/);
});

test("Brand CSS is scoped and preserves fixed black and white chrome", () => {
  for (const name of ["header", "footer"]) {
    const css = readFileSync(require.resolve(`@130public/${name}/css`), "utf8");
    assert.doesNotMatch(css, /(?:^|\n)(?:body|html|:root|\*|a|span)\s*[,{]/);
    assert.match(css, /:focus-visible/);
    assert.match(css, /min-height: var\(--size-target, 44px\)/);
  }
  const header = readFileSync(require.resolve("@130public/header/css"), "utf8");
  const footer = readFileSync(require.resolve("@130public/footer/css"), "utf8");
  assert.match(header, /background: #fff/);
  assert.match(header, /color: #000/);
  assert.match(footer, /background: #000/);
  assert.match(footer, /color: #fff/);
});
