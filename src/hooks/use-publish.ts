"use client";

import { useEffect, useRef, useState } from "react";
import { withBase } from "@/config/base-path";
import { openTerminal } from "@/hooks/use-terminal";
import { ConnectionError } from "@/lib/admin/auth";
import { applyContent, planAll, type Planned } from "@/lib/admin/batch";
import { parseSettings, type BlogSettings } from "@/lib/blog-settings";
import { toForm } from "@/lib/admin/blog-form";
import { isPrivate, type Change } from "@/lib/admin/changes";
import { cleanUp } from "@/lib/admin/clean-up";
import { DeployError, followDeploy, type DeployStep } from "@/lib/admin/deploy";
import { commit, RequestError, TokenRejectedError, type FileChange, type RepoFile } from "@/lib/admin/github";
import { photoStore } from "@/lib/admin/photos/store";
import { ConflictError } from "@/lib/admin/plan";
import type { Content } from "@/lib/admin/content";
import { BLOG_ID } from "@/lib/admin/drafts";
import type { ManagedPost } from "@/lib/admin/posts";
import { join, type Upload } from "@/lib/admin/uploads";
import { t } from "@/lib/i18n";
import { holdRenewal } from "@/lib/renew";

type Options = {
  posts: ManagedPost[];
  token: string;
  renew: () => Promise<string | null>;
  refresh: (token: string) => Promise<RepoFile[]>;
  onContent: (change: (content: Content) => Partial<Content>) => void;
  onExpire: () => void;
};

function explain(error: unknown) {
  if (error instanceof ConflictError) return t("그 사이 GitHub의 내용이 바뀌었습니다. 달라진 부분을 다시 확인해 주세요.");
  if (error instanceof TokenRejectedError) return t("로그인이 만료됐습니다.");
  if (error instanceof RequestError && [403, 404].includes(error.status)) return t("GitHub가 저장을 거절했습니다. 글 관리 앱의 저장소 권한을 확인해 주세요.");
  if (error instanceof ConnectionError) return t("GitHub에 연결하지 못했습니다. 잠시 뒤 다시 시도해 주세요.");
  return error instanceof Error ? error.message : t("저장하지 못했습니다.");
}

/** 블로그에 나온 주소. 비공개로 올렸거나 지웠으면 없다. 바로 앞에서 본 글이 브라우저에 남아 있어도 새 글이 보이게 한다 */
function urlOf({ change, post }: Planned, commit: string) {
  const url = change.kind === "about" ? "/about/" : post?.status === "published" ? post.url : undefined;
  return url && `${withBase(url)}?v=${commit.slice(0, 7)}`;
}

/** 다른 화면으로 옮겨도 이어지도록 글 관리 화면 전체에 하나만 둔다 */
export function usePublish({ posts, token, renew, refresh, onContent, onExpire }: Options) {
  /** 이 화면을 연 뒤에 올린 것. 최신순 */
  const [uploads, setUploads] = useState<Upload[]>([]);
  /** 화면을 지운 때. 그 전에 올린 것은 진행 상황에 보이지 않는다 */
  const [clearedAt, setClearedAt] = useState(0);
  const following = useRef<AbortController>(null);
  const latestToken = useRef(token);
  useEffect(() => {
    latestToken.current = token;
  }, [token]);
  useEffect(() => () => following.current?.abort(), []);

  const isSaving = uploads[0]?.step === "save" && !uploads[0].failure;

  const publish = async (changes: Change[], message: string, isRevert = false) => {
    if (isSaving) return;
    const id = crypto.randomUUID();
    const items = changes.map((change) => ({ id: change.id, title: change.title, kind: change.kind, isPrivate: isPrivate(change), isRevert }));
    // 저장하지 못한 것은 올린 것이 아니다. 다시 올리면 치운다
    setUploads((before) => [{ id, startedAt: Date.now(), items, step: "save" }, ...before.filter(({ step }) => step !== "save")]);
    openTerminal();
    /** 함께 나가는 앞의 것도 같이 바뀐다 */
    const show = (next: Partial<Upload>) => setUploads((before) => before.map((upload) => (upload.id === id || upload.joined?.id === id ? { ...upload, ...next } : upload)));
    const controller = new AbortController();
    try {
      const token = await renew();
      if (!token) return show({ failure: { message: explain(new TokenRejectedError()) } });
      latestToken.current = token;
      let planned: Planned[] = [];
      let changed: FileChange[] = [];
      const sha = await holdRenewal(() =>
        commit(token, message, async (files) => {
          ({ planned, changed } = await planAll(changes, { files, posts, photos: photoStore.all() }, token, { isFinal: true }));
          return changed;
        }),
      );
      show({ sha });
      onContent((content) => applyContent(content, planned));
      await holdRenewal(async () => {
        for (const { change, plan, sha } of planned) await cleanUp(change, plan, sha);
      });
      // 앞의 배포는 GitHub 가 멈추고 이번 배포가 둘 다 담는다. 이제 이것만 지켜보면 된다
      following.current?.abort();
      following.current = controller;
      setUploads((before) =>
        join(before, id, (item) => {
          const found = planned.find(({ change }) => change.id === item.id)!;
          const [text] = found.plan.texts;
          return { ...item, url: urlOf(found, sha), applied: item.kind === "blog" ? { before: parseSettings(text.before), sha: found.sha } : undefined };
        }),
      );
      await followDeploy(() => latestToken.current, sha, (step: DeployStep) => show({ step }), controller.signal);
      show({ step: "done" });
    } catch (error) {
      if (controller.signal.aborted) return;
      if (error instanceof TokenRejectedError) onExpire();
      if (error instanceof ConflictError) await refresh(latestToken.current).catch(() => {});
      show({ failure: { message: explain(error), url: error instanceof DeployError ? error.url : undefined } });
    }
  };

  /** 그 뒤에 설정이 또 바뀌었으면 지문이 달라 멈춘다. 다른 커밋은 건드리지 않는다 */
  const revert = ({ before, sha }: { before: BlogSettings; sha: string }) =>
    publish(
      [{ kind: "blog", id: BLOG_ID, title: t("블로그 설정"), isStale: false, sha, draft: { id: BLOG_ID, sha, savedAt: 0, document: toForm(before) } }],
      t("feat: 블로그 설정 되돌리기"),
      true,
    );

  const isFinished = uploads.every(({ step, failure }) => step === "done" || failure);
  const shown = uploads.filter(({ startedAt }) => startedAt > clearedAt);
  return { uploads, shown, isSaving, publish, revert, clear: isFinished && shown.length ? () => setClearedAt(Date.now()) : undefined };
}
