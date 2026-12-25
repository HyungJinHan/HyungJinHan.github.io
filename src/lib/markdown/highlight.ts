import { createHighlighterCoreSync } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import bash from "shiki/langs/bash.mjs";
import c from "shiki/langs/c.mjs";
import cpp from "shiki/langs/cpp.mjs";
import css from "shiki/langs/css.mjs";
import diff from "shiki/langs/diff.mjs";
import docker from "shiki/langs/docker.mjs";
import html from "shiki/langs/html.mjs";
import http from "shiki/langs/http.mjs";
import java from "shiki/langs/java.mjs";
import javascript from "shiki/langs/javascript.mjs";
import json from "shiki/langs/json.mjs";
import jsx from "shiki/langs/jsx.mjs";
import kotlin from "shiki/langs/kotlin.mjs";
import markdown from "shiki/langs/markdown.mjs";
import nix from "shiki/langs/nix.mjs";
import python from "shiki/langs/python.mjs";
import sass from "shiki/langs/sass.mjs";
import scss from "shiki/langs/scss.mjs";
import sql from "shiki/langs/sql.mjs";
import tsx from "shiki/langs/tsx.mjs";
import typescript from "shiki/langs/typescript.mjs";
import xml from "shiki/langs/xml.mjs";
import yaml from "shiki/langs/yaml.mjs";
import { escapeHtml } from "./kramdown/render";

/**
 * 색 이름과 거기에 드는 문법. 뒤에 적은 것이 앞의 것을 덮는다.
 * 실제 색은 post-content.css 의 .tok-* 가 테마에 맞춰 정한다.
 */
const SCOPES = {
  keyword: ["keyword", "storage", "support.type.primitive", "support.type.builtin", "constant.language", "variable.language"],
  plain: ["keyword.operator", "storage.type.generic", "storage.modifier.import", "storage.modifier.package", "punctuation"],
  word: ["keyword.operator.new", "keyword.operator.expression", "keyword.operator.instanceof", "keyword.other"],
  class: ["entity.name.type", "entity.name.class", "entity.other.inherited-class", "support.class", "storage.type.java", "storage.type.object.array.java", "entity.other.attribute-name", "support.type.property-name.css"],
  function: ["entity.name.function", "support.function", "markup.underline.link"],
  number: ["constant.numeric", "constant.character.escape", "constant.other.color"],
  string: ["string", "punctuation.definition.string", "variable.parameter", "markup.inline.raw", "markup.inserted"],
  tag: ["entity.name.tag", "support.type.property-name", "markup.heading", "entity.name.section", "punctuation.definition.list.begin.markdown", "punctuation.definition.heading", "markup.deleted"],
  comment: ["comment", "punctuation.definition.comment"],
};

const TOKEN_CLASS: Partial<Record<keyof typeof SCOPES, string>> = { plain: "", word: "keyword" };
const FOREGROUND = "#FFFFFF";
const names = Object.keys(SCOPES) as (keyof typeof SCOPES)[];
/** Shiki 는 색으로만 답하므로 이름마다 번호 색을 주고 다시 이름으로 바꾼다 */
const colorOf = (index: number) => `#${String(index + 1).padStart(6, "0")}`;
const classOf = new Map(names.map((name, index) => [colorOf(index), TOKEN_CLASS[name] ?? name]));

const highlighter = createHighlighterCoreSync({
  engine: createJavaScriptRegexEngine({ forgiving: true }),
  themes: [
    {
      name: "names",
      type: "dark",
      fg: FOREGROUND,
      bg: "#000000",
      settings: names.map((name, index) => ({ scope: SCOPES[name], settings: { foreground: colorOf(index) } })),
    },
  ],
  langs: [
    bash, c, cpp, css, diff, docker, html, http, java, javascript, json, jsx, kotlin, markdown, nix, python, sass, scss,
    sql, tsx, typescript, xml, yaml,
  ],
});

const known = new Set(highlighter.getLoadedLanguages());

/** 코드를 색 이름이 붙은 HTML 로 바꾼다. 모르는 언어는 색 없이 둔다 */
export function highlight(code: string, lang = "") {
  if (!known.has(lang)) return escapeHtml(code);
  // Shiki 는 한 줄에 0.5초를 넘기면 남은 글자의 색을 포기한다. 느린 기기에서도 끝까지 칠한다
  const lines = highlighter.codeToTokensBase(code, { lang, theme: "names", tokenizeTimeLimit: 0 });
  return lines
    .map((tokens) => {
      const parts: { name: string; text: string }[] = [];
      for (const { content, color } of tokens) {
        const name = content.trim() ? (classOf.get(color ?? "") ?? "") : (parts.at(-1)?.name ?? "");
        const last = parts.at(-1);
        if (last?.name === name) last.text += content;
        else parts.push({ name, text: content });
      }
      return parts
        .map(({ name, text }) => (name ? `<span class="tok-${name}">${escapeHtml(text)}</span>` : escapeHtml(text)))
        .join("");
    })
    .join("\n");
}
