import type { Metadata } from "next";
import { BlogShell } from "@/components/editor/blog-shell";
import { t } from "@/lib/i18n";
import { HtmlDocument } from "./html-document";
import { NotFoundView } from "@/components/state/not-found-view";
import { site } from "@/config/site";
import { getPosts, toTitles } from "@/lib/posts";
import { metadata as base } from "./layout";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

export { viewport } from "./layout";

export const metadata: Metadata = { ...base, title: `${t("페이지를 찾을 수 없습니다")} | ${site.title}` };

/** 틀(layout)까지 직접 그린다. not-found.tsx 로 두면 모든 화면에 이 화면의 내용이 딸려 간다 */
export default function GlobalNotFound() {
  const candidates = getPosts()
    .filter((post) => post.listed)
    .map((post) => ({ name: post.slug, ...toTitles(post), category: post.categories.at(-1) ?? "" }));
  return (
    <HtmlDocument>
      <BlogShell>
        <NotFoundView candidates={candidates} />
      </BlogShell>
    </HtmlDocument>
  );
}
