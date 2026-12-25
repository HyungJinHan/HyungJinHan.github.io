import { dump } from "js-yaml";
import { t } from "@/lib/i18n";
import { splitSource } from "@/lib/posts/front-matter";
import { isSame, toDocument, type PostDocument } from "./document";

const toYaml = (value: unknown) => dump(value, { flowLevel: 0, lineWidth: -1 }).trimEnd();

/** 머리말의 한 항목. 들여 쓴 아랫줄까지 */
const block = (key: string) => new RegExp(`^${key}:.*(?:\\n(?:[ \\t]+\\S.*|- .*))*`, "m");
/** 값 뒤에 적어 둔 설명. 따옴표가 있으면 # 이 글자일 수 있어 보지 않는다 */
const NOTE = /^[^"'\n]*?([ \t]+#.*)$/;

function setItem(header: string, key: string, text: string) {
  const old = block(key).exec(header);
  if (old) return header.replace(old[0], () => text + (text.includes("\n") ? "" : (NOTE.exec(old[0])?.[1] ?? "")));
  // 이미지는 여러 줄이라 맨 아래에 둔다
  if (/^image:/m.test(header)) return header.replace(/^image:/m, () => `${text}\nimage:`);
  return header ? `${header}\n${text}` : text;
}

function setImage(header: string, image: PostDocument["image"]) {
  const old = block("image").exec(header)?.[0];
  if (!image) return old ? header.replace(new RegExp(`${block("image").source}\\n?`, "m"), "").trimEnd() : header;
  let text = old?.includes("\n") ? old : "image:";
  for (const key of ["path", "alt"] as const) {
    const line = `  ${key}: ${toYaml(image[key])}`;
    // 긴 값은 더 들여 쓴 아랫줄로 이어지기도 한다
    const place = new RegExp(`^([ \\t]+)${key}:.*(?:\\n\\1[ \\t]+.*)*`, "m");
    text = place.test(text) ? text.replace(place, () => line) : `${text}\n${line}`;
  }
  return old ? header.replace(old, () => text) : setItem(header, "image", text);
}

const ITEMS = ["title", "description", "categories", "tags", "pin", "math", "mermaid", "published", "done"] as const;

/** 앞뒤에 딸려 온 빈칸을 뗀다 */
export const tidy = (document: PostDocument): PostDocument => ({
  ...document,
  title: document.title.trim(),
  description: document.description.trim(),
  slug: document.slug.trim().normalize("NFC"),
  categories: document.categories.map((name) => name.trim()),
  body: `${document.body.replace(/^\n+/, "").trimEnd()}\n`,
});

/**
 * 글 파일의 내용. 원래 파일이 있으면 고친 항목만 바꾸고 나머지는 설명과 빈 줄까지 그대로 둔다.
 * date 를 주면 게시일도 적는다.
 */
export function writeSource(original: string | null, document: PostDocument, date?: string) {
  const parts = original === null ? null : splitSource(original);
  const before = parts && toDocument(original!, document.slug);
  let header = parts?.header ?? "";
  for (const key of ITEMS) {
    if (!before || JSON.stringify(before[key]) !== JSON.stringify(document[key])) header = setItem(header, key, `${key}: ${toYaml(document[key])}`);
  }
  if (JSON.stringify(before?.image) !== JSON.stringify(document.image)) header = setImage(header, document.image);
  if (date) header = setItem(header, "date", `date: ${toYaml(date)}`);
  const isBodySame = before && before.body.trimEnd() === document.body.trimEnd();
  const body = isBodySame ? parts!.body : (parts ? /^\n*/.exec(parts.body)![0] : "\n") + document.body;
  const source = `---\n${header}\n---\n${body}`;
  // 카테고리가 없으면 읽을 수 없다. 올리기 전에 적어 달라고 알린다 (check.ts)
  if (!document.categories.length) return source;
  // 쓴 것을 다시 읽어 확인한다. 잘못 옮긴 머리말을 올리면 블로그를 만들지 못한다
  const written = toDocument(source, document.slug);
  const target = { ...document, imagePath: written.imagePath };
  if (!isSame({ ...written, body: written.body.trimEnd() }, { ...target, body: target.body.trimEnd() })) {
    throw new Error(t("글 정보를 파일로 옮기지 못했습니다. 제목이나 설명에 특별한 기호가 있는지 확인해 주세요."));
  }
  return source;
}
