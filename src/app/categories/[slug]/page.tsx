import { notFound } from "next/navigation";
import { PostList } from "@/components/post/post-list";
import { getCategories } from "@/lib/posts";
import { pageMetadata } from "@/lib/seo/metadata";

export const dynamicParams = false;

export const generateStaticParams = () => getCategories().map(({ slug }) => ({ slug }));

async function findCategory({ params }: PageProps<"/categories/[slug]">) {
  const slug = decodeURIComponent((await params).slug);
  return getCategories().find((term) => term.slug === slug) ?? notFound();
}

export async function generateMetadata(props: PageProps<"/categories/[slug]">) {
  const { name, slug } = await findCategory(props);
  return pageMetadata({ path: `/categories/${encodeURI(slug)}/`, title: name });
}

export default async function CategoryPage(props: PageProps<"/categories/[slug]">) {
  const { name, posts } = await findCategory(props);
  return (
    <>
      <h1>{name}</h1>
      <PostList posts={posts} />
    </>
  );
}
