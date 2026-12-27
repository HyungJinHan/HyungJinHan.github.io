import { t } from "@/lib/i18n";
import { parseFrontMatter, type FrontMatter } from "@/lib/posts/front-matter";

/** 글 쓰기 화면에서 고치는 것 전부 */
export type PostDocument = Pick<FrontMatter, "title" | "description" | "categories" | "tags" | "pin" | "math" | "mermaid" | "published" | "done" | "image"> & {
  /** 글 주소 /posts/여기/ */
  slug: string;
  /** 본문의 {{ page.image-path }} 자리에 들어간다 */
  imagePath: string;
  body: string;
};

/** 새 글. 다 쓴 다음에 공개로 바꾼다 */
export const BLANK: PostDocument = {
  title: "",
  description: "",
  categories: [],
  tags: [],
  pin: false,
  math: false,
  mermaid: false,
  published: false,
  done: false,
  image: undefined,
  slug: "",
  imagePath: "",
  body: "",
};

export const titleOf = ({ title }: Pick<PostDocument, "title">, isStarter = false) => title.trim() || (isStarter ? t("이름 없는 틀") : t("제목 없는 글"));

/** 머리말을 읽을 수 없으면 오류를 낸다. 머리말을 모른 채 고치면 원래 있던 것이 사라진다 */
export function toDocument(source: string, slug: string): PostDocument {
  const parsed = parseFrontMatter(source, slug);
  if (!parsed) throw new Error(t("{{slug}}: 머리말이 없습니다", { slug }));
  const { title, description, categories, tags, pin, math, mermaid, published, done, image } = parsed.data;
  return {
    title,
    description,
    categories,
    tags,
    pin,
    math,
    mermaid,
    published,
    done,
    image,
    slug,
    imagePath: parsed.data["image-path"],
    body: parsed.body.replace(/^\n+/, ""),
  };
}

const KEYS = Object.keys(BLANK) as (keyof PostDocument)[];

export const isSame = (a: PostDocument, b: PostDocument) => KEYS.every((key) => JSON.stringify(a[key]) === JSON.stringify(b[key]));
