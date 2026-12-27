import { ConnectMemo, PostMemo } from "@/components/memo/memo-loader";
import { EditorPage } from "@/components/editor/editor-page";
import { ShowOutline } from "@/components/editor/outline";
import { MarkdownIcon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { withBase } from "@/config/base-path";
import { LANGUAGES } from "@/lib/languages";
import { renderPlain, renderPost } from "@/lib/markdown";
import { hasMath } from "@/lib/markdown/math";
import { extractToc } from "@/lib/markdown/toc";
import { getPostUrls, type Post } from "@/lib/posts";
import { splitExample } from "@/lib/posts/example";
import { categoryPath } from "@/lib/posts/paths";
import { readingMinutes } from "@/lib/posts/reading-time";
import { postVersion } from "@/lib/posts/version";
import { postJsonLd } from "@/lib/seo/metadata";
import { LanguageSwitch } from "./language-switch";
import { Minimap } from "./minimap";
import { Name } from "./name";
import { OutlineSheet } from "./outline-sheet";
import { PostContent } from "./post-content";
import { PostExample } from "./post-example";
import { PostFooter } from "./post-footer";
import { PostHeader } from "./post-header";
import { PostPanel } from "./post-panel";

/** 글 하나. 원본과 번역이 함께 쓴다 */
export function PostView({ post }: { post: Post }) {
  const html = renderPost(post.slug, post.language);
  const example = splitExample(html);
  const urls = getPostUrls(post);
  const toc = extractToc(html);
  return (
    <EditorPage
      title={post.title}
      icon={<MarkdownIcon size={11} />}
      crumbs={[...post.categories.map((name) => ({ label: <Name key={name} of={name} />, href: categoryPath(name) })), { label: post.title }]}
      minimap={<Minimap key={post.url} />}
      panel={<PostPanel post={post} />}
    >
      {urls && <LanguageSwitch current={post.language} urls={urls} />}
      <JsonLd data={postJsonLd(post)} />
      {hasMath(html) && <link rel="stylesheet" href={withBase("/katex/katex.min.css")} precedence="default" />}
      <article lang={LANGUAGES[post.language].tag} data-url={post.url} data-version={postVersion(post)}>
        <PostHeader post={post} minutes={readingMinutes(renderPlain(post.markdown))} />
        <PostContent html={example?.before ?? html} language={post.language} />
        {example && (
          <>
            <PostExample figure={example.figure} post={example.post} />
            <PostContent html={example.after} language={post.language} />
          </>
        )}
      </article>
      {html.includes("data-memo=") && <ConnectMemo key={post.url} />}
      {html.includes("data-note=") && <PostMemo key={post.url} url={post.url} />}
      <PostFooter post={post} />
      <ShowOutline items={toc} />
      <OutlineSheet items={toc} />
    </EditorPage>
  );
}
