import { notFound } from "next/navigation";
import { PostView } from "@/components/post/post-view";
import type { Language } from "@/lib/languages";
import { getPost, getTranslatedPosts } from "@/lib/posts";
import { decodeSlug } from "@/lib/posts/paths";
import { postMetadata } from "@/lib/seo/metadata";
import { PLACEHOLDER } from "@/lib/static-params";

export const dynamicParams = false;

/** 번역한 글은 /en/posts/… 에 있다. 홈 2쪽(/page2/)과 폴더를 함께 써서 언어의 이름도 page 다 */
export function generateStaticParams() {
  const params = getTranslatedPosts().map(({ language, slug }) => ({ page: language as string, slug }));
  return params.length ? params : [{ page: PLACEHOLDER, slug: PLACEHOLDER }];
}

type Props = PageProps<"/[page]/posts/[slug]">;

async function findPost({ params }: Props) {
  const { page, slug } = await params;
  return getPost(decodeSlug(slug), page as Language) ?? notFound();
}

export const generateMetadata = async (props: Props) => postMetadata(await findPost(props));

export default async function TranslatedPostPage(props: Props) {
  return <PostView post={await findPost(props)} />;
}
