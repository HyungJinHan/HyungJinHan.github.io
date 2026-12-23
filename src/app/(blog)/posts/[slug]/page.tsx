import { notFound } from "next/navigation";
import { EditorPage } from "@/components/editor/editor-page";
import { MarkdownIcon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { OutlineSheet } from "@/components/post/outline-sheet";
import { PostContent } from "@/components/post/post-content";
import { PostFooter } from "@/components/post/post-footer";
import { PostPanel } from "@/components/post/post-panel";
import { PostHeader } from "@/components/post/post-header";
import { Toc } from "@/components/post/toc";
import { renderPlain, renderPost } from "@/lib/markdown";
import { hasMath } from "@/lib/markdown/math";
import { extractToc } from "@/lib/markdown/toc";
import { getPost, getPosts } from "@/lib/posts";
import { categoryPath, decodeSlug } from "@/lib/posts/paths";
import { readingMinutes } from "@/lib/posts/reading-time";
import { postVersion } from "@/lib/posts/version";
import { postJsonLd, postMetadata } from "@/lib/seo/metadata";

export const dynamicParams = false;

export const generateStaticParams = () => getPosts().map(({ slug }) => ({ slug }));

async function findPost({ params }: PageProps<"/posts/[slug]">) {
  return getPost(decodeSlug((await params).slug)) ?? notFound();
}

export const generateMetadata = async (props: PageProps<"/posts/[slug]">) => postMetadata(await findPost(props));

export default async function PostPage(props: PageProps<"/posts/[slug]">) {
  const post = await findPost(props);
  const html = renderPost(post.slug);
  const toc = extractToc(html);
  return (
    <EditorPage
      title={post.title}
      homeTab
      icon={<MarkdownIcon size={11} />}
      crumbs={[...post.categories.map((label) => ({ label, href: categoryPath(label) })), { label: post.title }]}
      aside={toc.length > 0 && <Toc items={toc} />}
      panel={<PostPanel post={post} />}
    >
      <JsonLd data={postJsonLd(post)} />
      {/* eslint-disable-next-line @next/next/no-css-tags -- 수식이 있는 글 몇 개에서만 받도록 따로 부른다 */}
      {hasMath(html) && <link rel="stylesheet" href="/katex/katex.min.css" precedence="default" />}
      <article data-url={post.url} data-version={postVersion(post)}>
        <PostHeader post={post} minutes={readingMinutes(renderPlain(post.markdown))} />
        <PostContent html={html} />
      </article>
      <PostFooter post={post} />
      <OutlineSheet items={toc} />
    </EditorPage>
  );
}
