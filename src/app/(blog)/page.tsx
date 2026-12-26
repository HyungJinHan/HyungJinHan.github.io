import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { HomeView } from "@/components/post/home-view";
import { pageMetadata, siteJsonLd } from "@/lib/seo/metadata";
import { homeTitle, homeUrls } from "@/lib/template/home";

export const generateMetadata = async (): Promise<Metadata> => pageMetadata({ path: "/", windowTitle: await homeTitle(), urls: homeUrls, next: "/page2/" });

export default function HomePage() {
  return (
    <>
      <JsonLd data={siteJsonLd} />
      <HomeView page={1} />
    </>
  );
}
