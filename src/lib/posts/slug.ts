/** 예전 블로그(Jekyll)와 같은 규칙. 바꾸면 카테고리 · 태그 주소가 달라진다. */
export function slugify(text: string) {
  return text
    .replace(/[^\p{M}\p{L}\p{Nd}]+/gu, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
}
