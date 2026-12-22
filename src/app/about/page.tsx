import { readFileSync } from "node:fs";
import { renderKramdown } from "@/lib/markdown/kramdown/render";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({ path: "/about/", title: "About" });

/** 소개 글의 원본은 지금 블로그와 같은 _tabs/about.md 다 */
const readAbout = () => readFileSync("_tabs/about.md", "utf8").replace(/^---[\s\S]*?\n---\n/, "");

export default function AboutPage() {
  return <article dangerouslySetInnerHTML={{ __html: renderKramdown(readAbout()) }} />;
}
