"use client";

import { useCallback, useEffect, useState } from "react";
import { t } from "@/lib/i18n";
import { usePhotos } from "./use-photos";
import { ConnectionError } from "@/lib/admin/auth";
import { planAll, type Planned } from "@/lib/admin/batch";
import { findBlanks, type Blank } from "@/lib/admin/blanks";
import { savedFiles, type Change } from "@/lib/admin/changes";
import { findProblems } from "@/lib/admin/check";
import { TokenRejectedError, type RepoFile } from "@/lib/admin/github";
import type { Repository, TextChange } from "@/lib/admin/plan";
import type { ManagedPost } from "@/lib/admin/posts";

export type Checked = { change: Change; texts: TextChange[]; problems: string[]; blanks: Blank[] };
type Options = { /** 보고 있는 것 */ change?: Change; /** 올릴 것 */ targets: Change[]; posts: ManagedPost[]; token: string; refresh: (token: string) => Promise<RepoFile[]>; onExpire: () => void; /** 올릴 것을 보는 화면을 열었다 */ isReviewing: boolean };

/** 글을 쓰다가 이만큼 멈추면 확인한다 */
const TYPING = 400;

/** 올리면 무엇이 달라지는지와 올려도 되는지. 옆 칸이나 화면을 열 때마다 저장소를 새로 읽어 그 사이 바뀐 것을 알아챈다 */
export function usePlan({ change, targets, posts, token, refresh, onExpire, isReviewing }: Options) {
  const [files, setFiles] = useState<RepoFile[]>();
  const [checked, setChecked] = useState<{ key: string; list: Checked[] }>();
  const [failure, setFailure] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const photos = usePhotos();

  const fail = useCallback(
    (error: Error) => {
      if (error instanceof TokenRejectedError) onExpire();
      setFailure(
        error instanceof TokenRejectedError ? t("로그인이 만료됐습니다.") : error instanceof ConnectionError ? t("GitHub에 연결하지 못했습니다.") : error.message,
      );
    },
    [onExpire],
  );

  useEffect(() => {
    let stale = false;
    refresh(token).then(
      (found) => {
        if (stale) return;
        setFailure(undefined);
        setFiles(found);
      },
      (error) => !stale && fail(error),
    );
    return () => {
      stale = true;
    };
  }, [token, refresh, attempt, fail, isReviewing]);

  // 보고 있는 것을 담지 않았으면 그것만 따로 견준다
  const groups = change && !targets.some(({ id }) => id === change.id) ? [targets, [change]] : [targets];
  // 목록은 그릴 때마다 새로 만들어진다. 내용이 바뀌었을 때만 다시 확인한다
  const key = JSON.stringify(groups.map((group) => group.map((change) => [change.id, change.kind, savedFiles(change), change.kind === "visibility" ? change.published : change.kind === "delete" || change.kind === "samples" || change.draft.savedAt])));
  useEffect(() => {
    if (!files) return;
    let stale = false;
    const check = () =>
      Promise.all(groups.map((group) => checkAll(group, { files, posts, photos }, token))).then(
        (found) => {
          if (stale) return;
          setFailure(undefined);
          setChecked({ key, list: found.flat() });
        },
        (error) => !stale && fail(error),
      );
    // 옆 칸을 열어 둔 채 글을 쓰면 누를 때마다 바뀐다. 잠시 멈췄을 때 한 번만 확인한다
    const timer = setTimeout(check, isReviewing ? 0 : TYPING);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- groups 대신 key 를 본다
  }, [key, files, posts, photos, token, fail, isReviewing]);

  const find = ({ id, kind }: Change) => checked?.list.find(({ change }) => change.id === id && change.kind === kind);
  return {
    /** 다른 글을 고른 직후에는 없을 수 있다 */
    checked: change && find(change),
    /** 올릴 것마다 확인한 결과. 다 확인하기 전에는 없다 */
    results: checked?.key === key ? targets.map((target) => find(target)!) : undefined,
    failure,
    retry: () => {
      setFailure(undefined);
      setAttempt(attempt + 1);
    },
  };
}

/** 함께 올리는 것은 다 올린 뒤의 저장소에서 확인한다. 서로 링크해도 되고, 함께 지우는 글을 링크하면 안 된다 */
async function checkAll(changes: Change[], repository: Repository, token: string): Promise<Checked[]> {
  const { planned, files, posts } = await planAll(changes, repository, token);
  /** 나 말고 다른 글. 함께 올리는 두 글의 파일이 같으면 목록에는 하나만 남으므로 따로 더한다 */
  const othersOf = ({ change, plan }: Planned) => [
    ...posts.filter(({ file }) => file !== plan.post?.file),
    ...planned.flatMap(({ change: { id }, post }) => (id !== change.id && post && post.file === plan.post?.file ? [post] : [])),
  ];
  return Promise.all(
    planned.map(async (item) => {
      const { change, plan } = item;
      return {
        change,
        texts: plan.texts,
        problems: await findProblems(plan, change.post, files, othersOf(item)),
        blanks: plan.post ? findBlanks(plan.post.document) : [],
      };
    }),
  );
}
