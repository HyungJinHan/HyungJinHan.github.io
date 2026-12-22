import { load } from "js-yaml";
import { z } from "zod";

const schema = z.object({
  title: z.string(),
  description: z.string(),
  categories: z.array(z.string()),
  tags: z.array(z.string()),
  date: z.string().optional(),
  pin: z.boolean().default(false),
  math: z.boolean().default(false),
  mermaid: z.boolean().default(false),
  /** false 면 사이트에 만들지 않는다 */
  published: z.boolean().default(true),
  /** false 면 글은 열리지만 홈 목록에서 빠진다 */
  done: z.boolean().default(true),
  "image-path": z.string().default(""),
  /** 대표 이미지 없이 쓴 글에는 없다 */
  image: z.object({ path: z.string(), alt: z.string().default("Preview Image") }).optional(),
});

export type FrontMatter = z.infer<typeof schema>;

const FENCE = /^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/;

export function splitSource(source: string) {
  const text = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const match = FENCE.exec(text);
  return match && { header: match[1], body: text.slice(match[0].length) };
}

/** 머리말이 없으면 글이 아니므로 null */
export function parseFrontMatter(source: string, name: string) {
  const parts = splitSource(source);
  if (!parts) return null;
  const result = schema.safeParse(load(parts.header));
  if (!result.success) throw new Error(`${name} 머리말 오류\n${z.prettifyError(result.error)}`);
  return { data: result.data, body: parts.body };
}
