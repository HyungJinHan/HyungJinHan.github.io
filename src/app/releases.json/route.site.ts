import en from "@/locales/en.json";
import ja from "@/locales/ja.json";
import { localizeReleases } from "@/lib/template/versions";
import { RECENT_COUNT, RELEASES } from "@/lib/releases";

export const dynamic = "force-static";

const recent = RELEASES.slice(0, RECENT_COUNT);
const translate = (words: Record<string, string>) => localizeReleases(recent, (text) => words[text] ?? text);

/** 글 관리에서 아직 가져오지 않은 버전의 릴리스 노트를 열 때만 받는다 */
export const GET = () => Response.json({ ko: recent, en: translate(en), ja: translate(ja) });
