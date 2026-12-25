import "server-only";

import { nameOf } from "@/lib/i18n";
import type { Language } from "@/lib/languages";
import { renderPlain } from "@/lib/markdown";
import { getPosts } from "@/lib/posts";
import type { SearchItem } from "./match";
import { toPlainText } from "./text";

/** 그래프를 그리는 코드는 읽는 글이 아니다 */
const MERMAID = /^[ \t]*```mermaid[\s\S]*?^[ \t]*```[ \t]*$/gm;

/** 그 언어로 찾을 글. 옮기지 않은 글은 원본으로 찾는다 */
export const getSearchItems = (language: Language) =>
  getPosts()
    .filter((post) => post.listed)
    .map((post) => post.translations?.[language] ?? post)
    .map(
      ({ title, url, categories, tags, markdown }): SearchItem => ({
        title,
        url,
        categories: categories.map((name) => nameOf(name, language)),
        tags: tags.map((name) => nameOf(name, language)),
        text: toPlainText(renderPlain(markdown.replace(MERMAID, ""))),
      }),
    );
