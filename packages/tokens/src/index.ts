import data from "./tokens.json";

export const tokens = data;
export type ThemeName = keyof typeof tokens.themes;
export type ColorTheme = typeof tokens.themes[ThemeName];
