import { HomeView } from "@/components/post/home-view";
import { getHomePages } from "@/lib/posts";
import { homePath } from "@/lib/posts/paths";
import { pageMetadata } from "@/lib/seo/metadata";

export const dynamicParams = false;

const numberOf = (page: string) => Number(page.replace("page", ""));

export const generateStaticParams = () =>
  getHomePages()
    .slice(1)
    .map((_, index) => ({ page: `page${index + 2}` }));

export async function generateMetadata({ params }: PageProps<"/[page]">) {
  const number = numberOf((await params).page);
  return pageMetadata({
    path: homePath(number),
    previous: homePath(number - 1),
    next: number < getHomePages().length ? homePath(number + 1) : undefined,
  });
}

export default async function HomeListPage({ params }: PageProps<"/[page]">) {
  return <HomeView page={numberOf((await params).page)} />;
}
