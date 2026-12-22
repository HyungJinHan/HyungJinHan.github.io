"use client";

import { useCallback } from "react";
import { useDocument } from "./use-document";
import { BLANK, isSame, toDocument } from "@/lib/admin/document";
import { draftStore } from "@/lib/admin/drafts";
import type { Target } from "@/lib/admin/rows";
import { parseFileName } from "@/lib/posts/file-name";

type Options = { target: Target; token: string; onExpire: () => void };

/** 고치는 글 하나 */
export function usePostDocument({ target: { id, post, draft }, token, onExpire }: Options) {
  const file = post?.file;
  const parse = useCallback((source: string) => toDocument(source, parseFileName(file!)!.slug), [file]);
  return useDocument({ id, sha: post?.sha, blank: post ? undefined : BLANK, draft, store: draftStore, parse, isSame, token, onExpire });
}
