/** 고치는 순서. 왼쪽 메뉴도 이 순서로 보인다 */
export const SECTIONS = [
  { id: "profile", name: "프로필" },
  { id: "links", name: "링크 · 연락처" },
  { id: "image", name: "움짤" },
  { id: "intro", name: "소개 글" },
  { id: "skills", name: "기술" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];
