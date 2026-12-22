import { slugify } from "./slug";

export const homePath = (page: number) => (page === 1 ? "/" : `/page${page}/`);
/** 제목에 ? 나 # 이 있어도 주소가 끊기지 않게 한다 */
export const postPath = (slug: string) => `/posts/${encodeURI(slug).replace(/[?#]/g, encodeURIComponent)}/`;

/** Next.js 가 넘겨주는 주소 조각을 글 이름으로 되돌린다. 제목에 % 가 있으면 일부만 바뀌어 온다 */
export function decodeSlug(param: string) {
  try {
    return decodeURIComponent(param);
  } catch {
    return param.replace(/%(?:3F|23)/g, decodeURIComponent);
  }
}

export const categoryPath = (name: string) => `/categories/${encodeURI(slugify(name))}/`;
export const tagPath = (name: string) => `/tags/${encodeURI(slugify(name))}/`;
