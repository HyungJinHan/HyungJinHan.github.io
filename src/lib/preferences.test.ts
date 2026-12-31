import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BROWSER_COLOR } from "./preferences";

const css = readFileSync("src/app/theme.css", "utf8");
const palettes = [...css.matchAll(/^(?:\[data-color="([\w-]+)"\])?\[data-theme="(\w+)"\] \{([^}]+)\}/gm)].map(
  ([, color = "one", theme, body]) => ({
    name: `${color} ${theme}`,
    color,
    theme,
    values: Object.fromEntries([...body.matchAll(/--([\w-]+): (.+);/g)].map(([, name, value]) => [name, value])),
  }),
);

function brightness(hex: string) {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const value = parseInt(hex.slice(at, at + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(one: string, other: string) {
  const [dark, light] = [brightness(one), brightness(other)].sort((a, b) => a - b);
  return (light + 0.05) / (dark + 0.05);
}

const TEXTS = [
  "text", "text-dim", "text-strong", "heading", "link", "hash", "line-number",
  "syntax-keyword", "syntax-string", "syntax-number", "syntax-function", "syntax-class", "syntax-comment",
];

/** 처음부터 쓰던 색이라 그대로 둔 것. 4.5 에 조금 못 미친다 */
const KNOWN_FAINT: Record<string, string[]> = {
  "one dark": ["line-number / editor", "syntax-comment / editor"],
  "one light": ["hash / shell"],
};

describe("색 테마", () => {
  it("고를 수 있는 테마마다 어두운 색과 밝은 색이 있고, 주소창 색은 테두리 색과 같다", () => {
    const shells = Object.entries(BROWSER_COLOR).flatMap(([color, themes]) =>
      Object.entries(themes).map(([theme, shell]) => [`${color} ${theme}`, shell]),
    );
    expect(palettes.map(({ name, values }) => [name, values.shell])).toEqual(shells);
  });

  it.each(palettes)("$name: 빠진 색이 없고 글자가 흐리지 않다", ({ name: palette, values }) => {
    const missing = Object.keys(palettes[0].values).filter((name) => name !== "marker-cursor" && !values[name]);
    expect(missing).toEqual([]);
    const faint = TEXTS.flatMap((name) =>
      ["editor", "shell"].filter((back) => contrast(values[name], values[back]) < 4.5).map((back) => `${name} / ${back}`),
    );
    expect(faint).toEqual(KNOWN_FAINT[palette] ?? []);
    expect(contrast(values.code, values["code-bg"])).toBeGreaterThanOrEqual(4.5);
    for (const name of ["primary", "danger"]) expect(contrast("#ffffff", values[name])).toBeGreaterThanOrEqual(4.5);
  });
});
