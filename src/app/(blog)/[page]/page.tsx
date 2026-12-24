import { notFound } from "next/navigation";
import { HomeView } from "@/components/post/home-view";
import { getHomePages } from "@/lib/posts";
import { homePath } from "@/lib/posts/paths";
import { pageMetadata } from "@/lib/seo/metadata";
import { staticParams } from "@/lib/static-params";

export const dynamicParams = false;

export const generateStaticParams = () =>
  staticParams(
    "page",
    getHomePages()
      .slice(1)
      .map((_, index) => `page${index + 2}`),
  );

async function findNumber({ params }: PageProps<"/[page]">) {
  const number = Number((await params).page.replace("page", ""));
  return getHomePages()[number - 1] ? number : notFound();
}

export async function generateMetadata(props: PageProps<"/[page]">) {
  const number = await findNumber(props);
  return pageMetadata({
    path: homePath(number),
    previous: homePath(number - 1),
    next: number < getHomePages().length ? homePath(number + 1) : undefined,
  });
}

export default async function HomeListPage(props: PageProps<"/[page]">) {
  return <HomeView page={await findNumber(props)} />;
}
