import { RELEASES } from "@/lib/releases";
import { toVersionInfo } from "@/lib/template/versions";

export const dynamic = "force-static";

/** 이 템플릿으로 만든 블로그의 글 관리가 열 때마다 받는다 */
export const GET = () => Response.json(toVersionInfo(RELEASES[0]));
