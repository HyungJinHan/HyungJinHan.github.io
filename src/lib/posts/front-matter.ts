import { load } from "js-yaml";
import { z } from "@/lib/zod";
import { t } from "@/lib/i18n";

const schema = z
  .object({
    title: z.string(),
    description: z.string(),
    categories: z.array(z.string()),
    tags: z.array(z.string()),
    date: z.string().optional(),
    /** 적지 않으면 블로그 주인의 이름이 나온다. 다른 블로그에서 옮겨 온 글에는 이름이 아닌 것이 있을 수 있어 건너뛴다 */
    author: z.string().optional().catch(undefined),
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
  })
  // 비공개 글은 블로그에 만들지 않으므로 쓰다 만 채로 둘 수 있다
  .refine(({ published, categories }) => !published || categories.length > 0, { path: ["categories"], error: () => t("카테고리를 하나 이상 적어 주세요") });

/** 번역에는 옮긴 것만 적는다. 카테고리와 태그, 날짜는 원본을 따르고 나머지도 적지 않으면 원본을 따른다 */
const translationSchema = z.object({
  title: z.string(),
  description: z.string(),
  math: z.boolean().optional(),
  mermaid: z.boolean().optional(),
  published: z.boolean().default(true),
  "image-path": z.string().optional(),
  image: schema.shape.image,
});

export type FrontMatter = z.infer<typeof schema>;

const FENCE = /^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/;

export function splitSource(source: string) {
  const text = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const match = FENCE.exec(text);
  return match && { header: match[1], body: text.slice(match[0].length) };
}

function parse<T>(type: z.ZodType<T>, source: string, name: string) {
  const parts = splitSource(source);
  if (!parts) return null;
  const result = type.safeParse(load(parts.header));
  if (!result.success) throw new Error(`${name} ${t("머리말 오류")}\n${z.prettifyError(result.error)}`);
  return { data: result.data, body: parts.body };
}

/** 머리말이 없으면 글이 아니므로 null */
export const parseFrontMatter = (source: string, name: string) => parse(schema, source, name);
export const parseTranslation = (source: string, name: string) => parse(translationSchema, source, name);
