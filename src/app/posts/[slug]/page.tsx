import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { renderPost } from "@/lib/markdown";
import { getPost, getPosts } from "@/lib/posts";
import { formatDate } from "@/lib/posts/date";
import { postJsonLd, postMetadata } from "@/lib/seo/metadata";

export const dynamicParams = false;

export const generateStaticParams = () => getPosts().map(({ slug }) => ({ slug }));

async function findPost({ params }: PageProps<"/posts/[slug]">) {
  return getPost(decodeURIComponent((await params).slug)) ?? notFound();
}

export const generateMetadata = async (props: PageProps<"/posts/[slug]">) => postMetadata(await findPost(props));

export default async function PostPage(props: PageProps<"/posts/[slug]">) {
  const post = await findPost(props);
  return (
    <article>
      <JsonLd data={postJsonLd(post)} />
      <h1>{post.title}</h1>
      <p>{post.description}</p>
      <time dateTime={post.date.toISOString()}>{formatDate(post.date)}</time>
      <div dangerouslySetInnerHTML={{ __html: renderPost(post) }} />
    </article>
  );
}
