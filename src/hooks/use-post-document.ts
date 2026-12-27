"use client";

import { useCallback } from "react";
import { useDocument } from "./use-document";
import { BLANK, isSame, toDocument, type PostDocument } from "@/lib/admin/document";
import { draftStore } from "@/lib/admin/drafts";
import { readFile } from "@/lib/admin/github";
import type { Target } from "@/lib/admin/rows";
import { slugOf } from "@/lib/posts/file-name";

type Options = { target: Target; /** 새 글에 채워 넣을 내용 */ start?: PostDocument; token: string; onExpire: () => void };

/** 고치는 글 하나 */
export function usePostDocument({ target: { id, post, draft }, start = BLANK, token, onExpire }: Options) {
  const file = post?.file;
  const read = useCallback(async (key: string, sha: string) => toDocument(await readFile(key, sha), slugOf(file!)), [file]);
  return useDocument({ id, sha: post?.sha, blank: post ? undefined : start, draft, store: draftStore, read, isSame, token, onExpire });
}
