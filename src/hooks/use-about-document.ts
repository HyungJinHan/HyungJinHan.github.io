"use client";

import { t } from "@/lib/i18n";
import { useDocument } from "./use-document";
import { readAbout, type AboutDocument } from "@/lib/admin/about";
import { ABOUT_ID, aboutStore, type AboutDraft } from "@/lib/admin/drafts";
import { ABOUT_FILE, CONFIG_FILE } from "@/config/schema";

type Options = { sha?: string; draft?: AboutDraft; token: string; onExpire: () => void };

/** 항목의 순서는 파일에서 읽은 그대로다 */
const isSame = (a: AboutDocument, b: AboutDocument) => JSON.stringify(a) === JSON.stringify(b);

/** 고치는 정보 화면 */
export function useAboutDocument({ sha, draft, token, onExpire }: Options) {
  const about = useDocument({ id: ABOUT_ID, sha, draft, store: aboutStore, read: readAbout, isSame, token, onExpire });
  const missing = t("저장소에 정보 파일이 없습니다. {{CONFIG_FILE}} 과 {{ABOUT_FILE}} 을 확인해 주세요.", { CONFIG_FILE, ABOUT_FILE });
  return sha ? about : { ...about, document: undefined, failure: missing, retry: () => location.reload() };
}
