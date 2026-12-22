/** Jekyll 의 기본 slugify 와 같다. 카테고리 · 태그 주소가 지금과 같아야 한다. */
export function slugify(text: string) {
  return text
    .replace(/[^\p{M}\p{L}\p{Nd}]+/gu, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
}
