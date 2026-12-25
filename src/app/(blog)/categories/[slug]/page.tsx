import { notFound } from "next/navigation";
import { TermPage } from "@/components/section/term-page";
import { getCategories } from "@/lib/posts";
import { pageMetadata } from "@/lib/seo/metadata";
import { staticParams } from "@/lib/static-params";

export const dynamicParams = false;

export const generateStaticParams = () => staticParams("slug", getCategories().map(({ slug }) => slug));

async function findCategory({ params }: PageProps<"/categories/[slug]">) {
  const slug = decodeURIComponent((await params).slug);
  return getCategories().find((term) => term.slug === slug) ?? notFound();
}

export async function generateMetadata(props: PageProps<"/categories/[slug]">) {
  const { name, slug } = await findCategory(props);
  return pageMetadata({ path: `/categories/${encodeURI(slug)}/`, title: name });
}

export default async function CategoryPage(props: PageProps<"/categories/[slug]">) {
  return <TermPage kind="category" term={await findCategory(props)} />;
}
