import { PostList } from "@/components/post/post-list";
import { getHomePages } from "@/lib/posts";
import { pageMetadata } from "@/lib/seo/metadata";

export const dynamicParams = false;

const pathOf = (number: number) => (number === 1 ? "/" : `/page${number}/`);
const numberOf = (page: string) => Number(page.replace("page", ""));

export const generateStaticParams = () =>
  getHomePages()
    .slice(1)
    .map((_, index) => ({ page: `page${index + 2}` }));

export async function generateMetadata({ params }: PageProps<"/[page]">) {
  const number = numberOf((await params).page);
  return pageMetadata({
    path: pathOf(number),
    previous: pathOf(number - 1),
    next: number < getHomePages().length ? pathOf(number + 1) : undefined,
  });
}

export default async function HomeListPage({ params }: PageProps<"/[page]">) {
  return <PostList posts={getHomePages()[numberOf((await params).page) - 1]} />;
}
