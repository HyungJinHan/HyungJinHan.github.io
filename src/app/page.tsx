import { JsonLd } from "@/components/json-ld";
import { HomeView } from "@/components/post/home-view";
import { pageMetadata, siteJsonLd } from "@/lib/seo/metadata";

export const metadata = pageMetadata({ path: "/", next: "/page2/" });

export default function HomePage() {
  return (
    <>
      <JsonLd data={siteJsonLd} />
      <HomeView page={1} />
    </>
  );
}
