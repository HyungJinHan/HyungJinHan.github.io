import { notFound } from "next/navigation";
import { HomeView } from "@/components/post/home-view";
import type { Language } from "@/lib/languages";
import { getHomePages } from "@/lib/posts";
import { homePath } from "@/lib/posts/paths";
import { pageMetadata } from "@/lib/seo/metadata";
import { staticParams } from "@/lib/static-params";
import { homeLanguages, homeTexts, homeTitle, homeUrls } from "@/lib/template/home";

export const dynamicParams = false;

/** 홈의 2쪽부터(/page2/)와 다른 언어의 첫 화면(/en/) */
export const generateStaticParams = () =>
  staticParams("page", [
    ...getHomePages()
      .slice(1)
      .map((_, index) => `page${index + 2}`),
    ...homeLanguages,
  ]);

const findLanguage = async ({ params }: PageProps<"/[page]">) => {
  const { page } = await params;
  return homeLanguages.find((language) => language === page);
};

async function findNumber({ params }: PageProps<"/[page]">) {
  const number = Number((await params).page.replace("page", ""));
  return getHomePages()[number - 1] ? number : notFound();
}

const languageMetadata = async (language: Language) =>
  pageMetadata({
    path: homeUrls![language]!,
    language,
    urls: homeUrls,
    windowTitle: await homeTitle(language),
    description: (await homeTexts(language)).description,
    next: "/page2/",
  });

export async function generateMetadata(props: PageProps<"/[page]">) {
  const language = await findLanguage(props);
  if (language) return languageMetadata(language);
  const number = await findNumber(props);
  return pageMetadata({
    path: homePath(number),
    previous: homePath(number - 1),
    next: number < getHomePages().length ? homePath(number + 1) : undefined,
  });
}

export default async function HomeListPage(props: PageProps<"/[page]">) {
  const language = await findLanguage(props);
  if (language) return <HomeView page={1} language={language} intro={(await homeTexts(language)).intro} />;
  return <HomeView page={await findNumber(props)} />;
}
