import { site } from "@/config/site";
import type { Language } from "@/lib/languages";
import { getSearchItems } from "@/lib/search/items";
import { staticParams } from "@/lib/static-params";

export const dynamic = "force-static";
export const dynamicParams = false;

export const generateStaticParams = () => staticParams("page", site.languages.slice(1));

/** 고른 언어의 검색 목록 (/en/search.json) */
export async function GET(_: Request, { params }: RouteContext<"/[page]/search.json">) {
  return Response.json(getSearchItems((await params).page as Language));
}
