import { notFound } from "next/navigation";
import { PostView } from "@/components/post/post-view";
import { getPost, getPosts } from "@/lib/posts";
import { decodeSlug } from "@/lib/posts/paths";
import { postMetadata } from "@/lib/seo/metadata";
import { staticParams } from "@/lib/static-params";

export const dynamicParams = false;

export const generateStaticParams = () => staticParams("slug", getPosts().map(({ slug }) => slug));

async function findPost({ params }: PageProps<"/posts/[slug]">) {
  return getPost(decodeSlug((await params).slug)) ?? notFound();
}

export const generateMetadata = async (props: PageProps<"/posts/[slug]">) => postMetadata(await findPost(props));

export default async function PostPage(props: PageProps<"/posts/[slug]">) {
  return <PostView post={await findPost(props)} />;
}
