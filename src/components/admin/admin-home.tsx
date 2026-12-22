"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useDrafts, useRemovals } from "@/hooks/use-drafts";
import { usePublish } from "@/hooks/use-publish";
import { useRoute } from "@/hooks/use-route";
import type { Session } from "@/lib/admin/auth";
import { toChanges } from "@/lib/admin/changes";
import { createId, draftStore } from "@/lib/admin/drafts";
import { photoStore } from "@/lib/admin/photos/store";
import type { RepoFile } from "@/lib/admin/github";
import type { ManagedPost } from "@/lib/admin/posts";
import { editPath } from "@/lib/admin/route";
import { findTarget, toRows } from "@/lib/admin/rows";
import { AdminShell } from "./admin-shell";
import { ChangesScreen } from "./changes/changes-screen";
import { EditScreen } from "./editor/edit-screen";
import { ListScreen } from "./list-screen";
import { PostList } from "./post-list";

type AdminHomeProps = {
  session: Session;
  posts: ManagedPost[];
  onLogout: () => void;
  expire: () => void;
  renew: () => Promise<string | null>;
  refresh: (token: string) => Promise<RepoFile[]>;
  changePosts: (change: (posts: ManagedPost[]) => ManagedPost[]) => void;
};

const openNew = () => {
  location.hash = editPath(createId());
};

/** 목록은 글을 고치는 동안에도 남겨 두어 돌아왔을 때 찾던 말과 보던 자리가 그대로다 */
export function AdminHome({ session, posts: saved, onLogout, expire, renew, refresh, changePosts }: AdminHomeProps) {
  const written = useDrafts();
  const removals = useRemovals();
  const changes = toChanges(saved, written, removals);
  // 지우기로 한 글은 발행하기 전에도 목록에서 뺀다
  const removed = new Set(changes.filter(({ kind }) => kind === "delete").map(({ id }) => id));
  const posts = saved.filter(({ file }) => !removed.has(file));
  const drafts = written.filter(({ id }) => !removed.has(id));
  const route = useRoute();
  const target = findTarget(route.screen === "edit" ? route.id : null, posts, drafts);
  const isList = !target && route.screen !== "changes";
  const publisher = usePublish({ posts: saved, token: session.token, renew, refresh, onPosts: changePosts, onExpire: expire });
  const rows = toRows(posts, drafts);
  const [lastId, setLastId] = useState<string>();
  if (target && target.id !== lastId) setLastId(target.id);
  useEffect(() => {
    photoStore.sweep(draftStore.all().map(({ id }) => id)).catch(() => {});
  }, []);
  const list = useScrollMemory(isList);

  const account = { login: session.login, onLogout };
  const last = findTarget(lastId ?? null, posts, drafts)?.id ?? rows[0]?.id;
  return (
    <>
      <div ref={list} hidden={!isList}>
        <AdminShell
          account={account}
          screen="list"
          changeCount={changes.length}
          editPath={last && editPath(last)}
          status={
            <>
              <span>{session.login} 로그인됨</span>
              <span className="ml-auto">글 {posts.length}개</span>
            </>
          }
        >
          <ListScreen account={account} onNew={openNew} changeCount={changes.length}>
            <PostList rows={rows} onNew={openNew} />
          </ListScreen>
        </AdminShell>
      </div>
      {target && (
        <EditScreen
          key={target.id}
          target={target}
          posts={posts}
          drafts={drafts}
          token={session.token}
          account={account}
          onNew={openNew}
          onExpire={expire}
          changeCount={changes.length}
        />
      )}
      {route.screen === "changes" && (
        <ChangesScreen
          id={route.id}
          changes={changes}
          posts={saved}
          token={session.token}
          account={account}
          editPath={last && editPath(last)}
          publisher={publisher}
          refresh={refresh}
          onExpire={expire}
        />
      )}
    </>
  );
}

function useScrollMemory(shown: boolean) {
  const top = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (shown) scrollTo(0, top.current);
  }, [shown]);
  useEffect(() => {
    if (!shown) return;
    const remember = () => {
      // 목록을 감추면 화면이 짧아져 맨 위로 올라간다. 그것은 적지 않는다
      if (!box.current?.hidden) top.current = scrollY;
    };
    addEventListener("scroll", remember, { passive: true });
    return () => removeEventListener("scroll", remember);
  }, [shown]);
  return box;
}
