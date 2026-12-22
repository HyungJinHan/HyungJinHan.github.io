import { readFileSync } from "node:fs";
import { SectionPage } from "@/components/section/section-page";
import { renderMarkdown } from "@/lib/markdown";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({ path: "/about/", title: "About" });

/** 소개 글의 원본은 지금 블로그와 같은 _tabs/about.md 다 */
const readAbout = () => readFileSync("_tabs/about.md", "utf8").replace(/^---[\s\S]*?\n---\n/, "");

export default function AboutPage() {
  return (
    <SectionPage href="/about/">
      <article className="post-content about-content" dangerouslySetInnerHTML={{ __html: renderMarkdown(readAbout()) }} />
    </SectionPage>
  );
}
