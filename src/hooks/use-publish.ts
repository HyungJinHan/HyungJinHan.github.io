"use client";

import { useEffect, useRef, useState } from "react";
import { ConnectionError } from "@/lib/admin/auth";
import { isPrivate, savedFiles, type Change, type PostChange } from "@/lib/admin/changes";
import { DeployError, followDeploy, type DeployStep } from "@/lib/admin/deploy";
import { draftStore, aboutStore, removalStore } from "@/lib/admin/drafts";
import { commit, contentSha, RequestError, TokenRejectedError, type RepoFile } from "@/lib/admin/github";
import { photoStore } from "@/lib/admin/photos/store";
import { assertFresh, ConflictError, makePlan, type Plan } from "@/lib/admin/plan";
import type { Content } from "@/lib/admin/content";
import { readPost, replacePost, type ManagedPost } from "@/lib/admin/posts";

export type Publishing = {
  title: string;
  kind: Change["kind"];
  isPrivate: boolean;
  step: "save" | DeployStep | "done";
  /** 블로그에 나온 주소. 비공개로 올렸거나 지웠으면 없다 */
  url?: string;
  failure?: { message: string; url?: string };
};

type Options = {
  posts: ManagedPost[];
  token: string;
  renew: () => Promise<string | null>;
  refresh: (token: string) => Promise<RepoFile[]>;
  onContent: (change: (content: Content) => Partial<Content>) => void;
  onExpire: () => void;
};

function explain(error: unknown) {
  if (error instanceof ConflictError) return "그 사이 GitHub의 내용이 바뀌었습니다. 달라진 부분을 다시 확인해 주세요.";
  if (error instanceof TokenRejectedError) return "로그인이 만료됐습니다.";
  if (error instanceof RequestError && [403, 404].includes(error.status)) return "GitHub가 저장을 거절했습니다. 글 관리 앱의 저장소 권한을 확인해 주세요.";
  if (error instanceof ConnectionError) return "GitHub에 연결하지 못했습니다. 잠시 뒤 다시 시도해 주세요.";
  return error instanceof Error ? error.message : "발행하지 못했습니다.";
}

/** 올린 것을 이 브라우저에서 치운다. 올리는 사이에 더 고쳤으면 그 내용은 이어서 고칠 수 있게 남긴다 */
async function clean(change: Change, { post, photos }: Plan, sha: string) {
  if (change.kind === "about") cleanAbout(change.draft.savedAt, sha);
  else cleanPost(change, post, sha);
  // 치우지 못한 사진은 자리만 차지한다. 내용은 이미 올라갔다
  await photoStore.release(photos).catch(() => {});
}

function cleanAbout(savedAt: number, sha: string) {
  for (const latest of aboutStore.all()) {
    if (latest.savedAt === savedAt) aboutStore.remove(latest.id);
    else aboutStore.save({ ...latest, sha });
  }
}

function cleanPost(change: PostChange, post: Plan["post"], sha: string) {
  removalStore.remove(change.id);
  const latest = draftStore.all().find(({ id }) => id === change.id);
  draftStore.remove(change.id);
  if (post && latest && change.kind !== "delete" && latest.savedAt !== change.draft.savedAt) draftStore.save({ ...latest, id: post.file, sha });
}

/** 다른 화면으로 옮겨도 이어지도록 글 관리 화면 전체에 하나만 둔다 */
export function usePublish({ posts, token, renew, refresh, onContent, onExpire }: Options) {
  const [publishing, setPublishing] = useState<Publishing | null>(null);
  const following = useRef<AbortController>(null);
  const latestToken = useRef(token);
  useEffect(() => {
    latestToken.current = token;
  }, [token]);
  useEffect(() => () => following.current?.abort(), []);

  const isSaving = publishing?.step === "save" && !publishing.failure;

  const publish = async (change: Change, message: string) => {
    if (isSaving) return;
    following.current?.abort();
    const { signal } = (following.current = new AbortController());
    let state: Publishing = { title: change.title, kind: change.kind, isPrivate: isPrivate(change), step: "save" };
    const show = (next: Partial<Publishing>) => {
      state = { ...state, ...next };
      if (!signal.aborted) setPublishing(state);
    };
    show({});
    try {
      const token = await renew();
      if (!token) return show({ failure: { message: explain(new TokenRejectedError()) } });
      latestToken.current = token;
      let plan!: Plan;
      const sha = await commit(token, message, async (files) => {
        plan = await makePlan(change, { files, posts, photos: photoStore.all() }, token);
        assertFresh(change, plan, files);
        return plan.files;
      });
      const { post, texts } = plan;
      const blob = (await Promise.all(texts.map(({ after }) => contentSha(after)))).join(" ");
      const next = post ? readPost({ path: post.file, sha: blob }, texts[0].after) : null;
      onContent(({ posts }) =>
        change.kind === "about" ? { aboutSha: blob } : { posts: replacePost(posts, savedFiles(change)[0]?.path ?? change.id, next) },
      );
      await clean(change, plan, blob);
      // 바로 앞에서 본 글이 브라우저에 남아 있어도 새 글이 보이게 한다
      const url = change.kind === "about" ? "/about/" : next?.status === "published" ? next.url : undefined;
      show({ step: "build", url: url && `${url}?v=${sha.slice(0, 7)}` });
      await followDeploy(() => latestToken.current, sha, (step) => show({ step }), signal);
      show({ step: "done" });
    } catch (error) {
      if (signal.aborted) return;
      if (error instanceof TokenRejectedError) onExpire();
      if (error instanceof ConflictError) await refresh(latestToken.current).catch(() => {});
      show({ failure: { message: explain(error), url: error instanceof DeployError ? error.url : undefined } });
    }
  };

  return { publishing, isSaving, publish };
}
