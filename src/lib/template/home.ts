import "server-only";

import { site } from "@/config/site";
import { isTemplateSite, template } from "@/config/template";
import { defaultLanguage, loadLanguage, t } from "@/lib/i18n";
import type { Language } from "@/lib/languages";

/** 첫 화면 맨 위의 소개 */
export type HomeIntro = Pick<typeof site, "tagline" | "author" | "job">;

const homeUrl = (language: Language) => (language === defaultLanguage ? "/" : `/${language}/`);

/** 언어마다 따로 만드는 첫 화면의 주소. 설명 사이트에만 있다. 글을 한 언어로 쓰는 블로그에서는 같은 화면이 여러 주소로 나뉠 뿐이다 */
export const homeUrls: Partial<Record<Language, string>> | undefined = isTemplateSite ? Object.fromEntries(site.languages.map((language) => [language, homeUrl(language)])) : undefined;

/** 기본 언어 말고 따로 만들 첫 화면 */
export const homeLanguages = homeUrls ? site.languages.filter((language) => language !== defaultLanguage) : [];

/** 설명 사이트 첫 화면의 창 제목. 이름을 모르는 사람도 검색으로 찾게 무엇인지 함께 적는다. 내 블로그는 블로그 제목을 그대로 쓴다 */
export async function homeTitle(lng: Language = defaultLanguage) {
  if (!isTemplateSite) return;
  await loadLanguage(lng);
  return t("{{name}} | VS Code를 닮은 Next.js 블로그 템플릿", { name: template.name, lng });
}

/** 다른 언어의 첫 화면에 쓰는 글자. 원문은 blog.config.json 의 것과 같다 */
export async function homeTexts(lng: Language) {
  await loadLanguage(lng);
  const intro: HomeIntro = { tagline: t("코드처럼 보이지만, 블로그입니다", { lng }), author: t("글쓴이", { lng }), job: t("개발자", { lng }) };
  return { intro, description: t("코드 편집기를 닮은 Next.js 블로그 템플릿. 글은 마크다운으로 쓰고 GitHub Pages에 올립니다.", { lng }) };
}
