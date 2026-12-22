import type { Metadata } from "next";
import { NotFoundView } from "@/components/state/not-found-view";
import { site } from "@/config/site";
import { getPosts } from "@/lib/posts";

export const metadata: Metadata = { title: `페이지를 찾을 수 없습니다 | ${site.title}` };

export default function NotFound() {
  const candidates = getPosts()
    .filter((post) => post.listed)
    .map(({ slug, title, url, categories }) => ({ name: slug, title, url, category: categories.at(-1) ?? "" }));
  return <NotFoundView candidates={candidates} />;
}
