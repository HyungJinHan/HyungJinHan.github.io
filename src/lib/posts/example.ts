import { parseKst } from "./date";
import { parseFileName } from "./file-name";
import { parseFrontMatter, splitSource } from "./front-matter";

/** 설명 글에서 파일의 줄과 화면의 자리를 잇는 번호. 화면에 나오는 순서다 */
export const PARTS = { url: 1, title: 2, categories: 3, description: 4, date: 5, image: 6, body: 7, heading: 8, tags: 9 };
export type PartName = keyof typeof PARTS;

/** 코드 상자에 {: .post-example file="날짜-주소.md" } 를 붙인 곳 */
const FIGURE = /<figure class="code-block post-example">[\s\S]*?<\/figure>/;
const ENTITIES: Record<string, string> = { "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&amp;": "&" };
const toText = (html: string) => html.replace(/<[^>]+>/g, "").replace(/&(?:lt|gt|quot|#39|amp);/g, (entity) => ENTITIES[entity]);

/** 예시로 적은 파일이 글이 되면 어떤 모습인지 보여 줄 자리를 찾는다. 글 파일로 읽을 수 없으면 코드 상자로 남긴다 */
export function splitExample(html: string) {
  const figure = FIGURE.exec(html);
  if (!figure) return null;
  const [name, source] = ["figcaption", "code"].map((tag) => toText(figure[0].match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))?.[1] ?? ""));
  const file = parseFileName(name);
  const parsed = file && parseFrontMatter(source, name);
  if (!parsed) return null;
  return {
    before: html.slice(0, figure.index),
    figure: addNumbers(figure[0], source),
    after: html.slice(figure.index + figure[0].length),
    post: { ...parsed.data, url: file.url, date: parseKst(parsed.data.date ?? file.date), markdown: parsed.body },
  };
}

const HEADING = /^#{2,} /;

/** 번호를 붙일 줄. 본문은 첫 문단에만 붙인다 */
export function findParts(source: string) {
  const lines = source.split("\n");
  const start = lines.length - (splitSource(source)?.body.split("\n").length ?? 0);
  const find = (part: PartName, matches: (line: string, index: number) => boolean) => ({ part, line: lines.findIndex(matches) + 1 });
  return [
    ...(["title", "categories", "description", "date", "image", "tags"] as const).map((part) =>
      find(part, (line, index) => index < start && line.startsWith(`${part}:`)),
    ),
    find("body", (line, index) => index >= start && line.trim() !== "" && !HEADING.test(line)),
    find("heading", (line, index) => index >= start && HEADING.test(line)),
  ].filter(({ line }) => line > 0);
}

const number = (part: PartName, attributes = "") => `<span class="part" aria-hidden="true"${attributes}>${PARTS[part]}</span>`;

const addNumbers = (figure: string, source: string) =>
  figure
    .replace("<button", `${number("url")}<button`)
    .replace(/<\/div>\s*<\/figure>$/, (end) => findParts(source).map(({ part, line }) => number(part, ` style="--row: ${line}"`)).join("") + end);
