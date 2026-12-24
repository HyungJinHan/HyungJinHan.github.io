export type Language = "ko" | "en" | "ja";

/** 언어의 이름은 그 언어로 적는다. 화면의 언어를 읽지 못해도 자기 언어를 찾을 수 있다 */
export const LANGUAGES: Record<Language, { name: string; /** html 의 lang */ tag: string; /** 공유 미리보기에 적는 값 */ locale: string }> = {
  ko: { name: "한국어", tag: "ko-KR", locale: "ko_KR" },
  en: { name: "English", tag: "en", locale: "en_US" },
  ja: { name: "日本語", tag: "ja", locale: "ja_JP" },
};
