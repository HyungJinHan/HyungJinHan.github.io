import { notFound } from "next/navigation";
import { TermPage } from "@/components/section/term-page";
import { getTags } from "@/lib/posts";
import { pageMetadata } from "@/lib/seo/metadata";
import { staticParams } from "@/lib/static-params";

export const dynamicParams = false;

export const generateStaticParams = () => staticParams("slug", getTags().map(({ slug }) => slug));

async function findTag({ params }: PageProps<"/tags/[slug]">) {
  const slug = decodeURIComponent((await params).slug);
  return getTags().find((term) => term.slug === slug) ?? notFound();
}

export async function generateMetadata(props: PageProps<"/tags/[slug]">) {
  const { name, slug } = await findTag(props);
  return pageMetadata({ path: `/tags/${encodeURI(slug)}/`, title: name });
}

export default async function TagPage(props: PageProps<"/tags/[slug]">) {
  return <TermPage kind="tag" term={await findTag(props)} />;
}
