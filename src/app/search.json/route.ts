import { defaultLanguage } from "@/lib/i18n";
import { getSearchItems } from "@/lib/search/items";

export const dynamic = "force-static";

/** 검색 창을 열 때 받는 글 목록 */
export const GET = () => Response.json(getSearchItems(defaultLanguage));
