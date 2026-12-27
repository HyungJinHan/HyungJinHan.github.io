import { globSync, readFileSync } from "node:fs";
import ts from "typescript";
import { expect, test } from "vitest";
import en from "./en.json";
import ja from "./ja.json";

const HANGUL = /[가-힣]/;
/** 화면에 나오지 않거나 블로그 주인이 쓰는 것. deployment.ts 의 말은 배포 기록에만 나온다 */
const SKIPPED = ["src/config/schema.ts", "src/config/check.ts", "src/config/sample.ts", "src/lib/deployment.ts", "src/lib/admin/local-repository.ts", "src/lib/languages.ts"];
/** 같은 말이 자리에 따라 다르게 옮겨지는 것 */
const CONTEXT = /_(facts|box|argument|text|syntax|language|settings|samples|kind|typed)$/;
const PARTICLES = ["이", "가", "로", "으로"];

const files = globSync("src/**/*.{ts,tsx}").filter((file) => !file.endsWith(".test.ts") && !SKIPPED.includes(file));

/** 코드에 적힌 한국어 문구와, 옮길 수 없는 모양으로 적힌 것 */
function readWords() {
  const words = new Set<string>();
  const wrong: string[] = [];
  for (const file of files) {
    const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const visit = (node: ts.Node) => {
      const isWrong = (ts.isJsxText(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) && HANGUL.test(node.text);
      if (isWrong) wrong.push(`${file}: ${node.text.trim()}`);
      if ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) && HANGUL.test(node.text)) words.add(node.text);
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  for (const particle of PARTICLES) words.delete(particle);
  return { words: [...words], wrong };
}

const { words, wrong } = readWords();
const slots = (text: string) => [...new Set([...text.matchAll(/{{\w+}}|<\/?\w+>/g)].map(([slot]) => slot))].sort();

test("문구는 t 나 T 에 문자열로 적는다", () => {
  // 이슈 본문은 받는 사람이 읽도록 한국어로 둔다
  expect(wrong.filter((text) => !text.startsWith("src/lib/template/contact.ts"))).toEqual([]);
});

test.each(Object.entries({ en, ja }) as [string, Record<string, string>][])("%s 로 옮기지 않은 문구가 없다", (language, translated) => {
  const forms = (word: string) => (language === "en" && word.includes("{{count}}") ? [`${word}_one`, `${word}_other`] : [word]);
  const needed = words.flatMap(forms);
  expect(needed.filter((key) => !translated[key])).toEqual([]);
  expect(Object.keys(translated).filter((key) => !needed.includes(key.replace(CONTEXT, "")))).toEqual([]);
});

test.each(Object.entries({ en, ja }) as [string, Record<string, string>][])("%s 의 채울 자리가 원문과 같다", (_, translated) => {
  const changed = Object.entries(translated).filter(([key, text]) => {
    const original = slots(key).filter((slot) => slot !== "{{particle}}");
    return slots(text).join() !== original.join();
  });
  expect(changed).toEqual([]);
});
