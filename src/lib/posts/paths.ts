import { slugify } from "./slug";

export const homePath = (page: number) => (page === 1 ? "/" : `/page${page}/`);
export const categoryPath = (name: string) => `/categories/${encodeURI(slugify(name))}/`;
export const tagPath = (name: string) => `/tags/${encodeURI(slugify(name))}/`;
