import type { Language } from "@/lib/languages";

/** 글자만 모은 것에 번역을 붙인다. 화면은 고른 언어의 것이 있으면 그것으로 바꿔 보인다 */
export type Translated<T> = T & { translations?: Partial<Record<Language, T>> };
export type PostText = { url: string; title: string; description: string };

/** 고른 언어의 번역. 없으면 원본 */
export const localize = <T extends { translations?: Partial<Record<Language, object>> }>(item: T, language: string): T => ({
  ...item,
  ...item.translations?.[language as Language],
});

const TRANSLATION = /\.(ko|en|ja)\.md$/;

/** "날짜-주소.en.md" 는 "날짜-주소.md" 의 영어 번역이다. 번역이 아니면 null */
export function parseTranslationName(path: string) {
  const language = TRANSLATION.exec(path)?.[1] as Language | undefined;
  return language ? { language, original: path.replace(TRANSLATION, ".md") } : null;
}

export const isTranslationOf = (path: string, original: string) => parseTranslationName(path)?.original === original;

const PREFIX = /^\/(?:ko|en|ja)(?=\/posts\/)/;

export const translatedPath = (language: Language, path: string) => `/${language}${path}`;
/** 번역한 글의 주소에서 원본의 주소를 얻는다. 다른 주소는 그대로 둔다 */
export const originalPath = (path: string) => path.replace(PREFIX, "");
export const isPostPath = (path: string) => originalPath(path).startsWith("/posts/");
