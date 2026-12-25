"use client";

import { isSameForm, readForm } from "@/lib/admin/blog-form";
import { BLOG_ID, blogStore, type BlogDraft } from "@/lib/admin/drafts";
import { CONFIG_FILE } from "@/config/schema";
import { t } from "@/lib/i18n";
import { useDocument } from "./use-document";

type Options = { sha?: string; draft?: BlogDraft; token: string; onExpire: () => void };

/** 고치는 블로그 설정 */
export function useBlogForm({ sha, draft, token, onExpire }: Options) {
  const form = useDocument({ id: BLOG_ID, sha, draft, store: blogStore, read: readForm, isSame: isSameForm, token, onExpire });
  const missing = t("저장소에 설정 파일이 없습니다. {{file}} 을 확인해 주세요.", { file: CONFIG_FILE });
  return sha ? form : { ...form, document: undefined, failure: missing, retry: () => location.reload() };
}
