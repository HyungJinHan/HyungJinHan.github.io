import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { names, site } from "@/config/site";
import initialWords from "@/locales/default";
import type { Language } from "@/lib/languages";

export const defaultLanguage = site.languages[0];

/** 한국어 문구가 그대로 열쇠다. 한국어는 옮길 것이 없고, 빠진 문구는 한국어로 보인다 */
i18n.use(initReactI18next).init({
  lng: defaultLanguage,
  fallbackLng: false,
  resources: { [defaultLanguage]: { translation: initialWords } },
  initAsync: false,
  keySeparator: false,
  nsSeparator: false,
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
});

/** 컴포넌트 밖에서 쓴다. 컴포넌트에서는 언어를 바꿀 때 다시 그리도록 useTranslation 을 쓴다 */
export const t = i18n.t.bind(i18n);

/** 글 문법이 든 문구. 본문의 {{ }} 를 채울 자리로 보지 않는다 */
export const tRaw = (text: string) => (text ? t(text, { skipInterpolation: true }) : "");

/** 카테고리나 태그를 고른 언어로 부르는 이름. 적어 두지 않았으면 그대로 (blog.config.json 의 names) */
export const nameOf = (name: string, language = i18n.language) => names[name]?.[language as Language] ?? name;

const LOAD: Record<Language, () => Promise<{ default: Record<string, string> }>> = {
  ko: async () => ({ default: {} }),
  en: () => import("@/locales/en.json"),
  ja: () => import("@/locales/ja.json"),
};

/** 만들 때와 다른 언어의 문구는 고른 사람만 받는다 */
export async function loadLanguage(language: Language) {
  if (i18n.hasResourceBundle(language, "translation")) return;
  i18n.addResourceBundle(language, "translation", (await LOAD[language]()).default);
}

export async function changeLanguage(language: Language) {
  await loadLanguage(language);
  await i18n.changeLanguage(language);
}
