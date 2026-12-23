"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useDrafts, useAboutDraft, useRemovals } from "@/hooks/use-drafts";
import { usePublish } from "@/hooks/use-publish";
import { useRoute } from "@/hooks/use-route";
import type { Session } from "@/lib/admin/auth";
import { toChanges, toAboutChange } from "@/lib/admin/changes";
import type { Content } from "@/lib/admin/content";
import { createId, draftStore, aboutStore } from "@/lib/admin/drafts";
import { photoStore } from "@/lib/admin/photos/store";
import type { RepoFile } from "@/lib/admin/github";
import { editPath } from "@/lib/admin/route";
import { findTarget, toRows } from "@/lib/admin/rows";
import type { Calendar } from "@/lib/archive/calendar";
import { AboutScreen } from "./about/about-screen";
import { AdminShell } from "./admin-shell";
import { ChangesScreen } from "./changes/changes-screen";
import { AccountStatus } from "./demo-badge";
import { EditScreen } from "./editor/edit-screen";
import { ListScreen } from "./list-screen";
import { PostList } from "./post-list";

type AdminHomeProps = {
  session: Session;
  content: Content;
  /** 블로그의 글 기록 */
  calendar: Calendar;
  onLogout: () => void;
  expire: () => void;
  renew: () => Promise<string | null>;
  refresh: (token: string) => Promise<RepoFile[]>;
  changeContent: (change: (content: Content) => Partial<Content>) => void;
};

const openNew = () => {
  location.hash = editPath(createId());
};

/** 목록은 글을 고치는 동안에도 남겨 두어 돌아왔을 때 찾던 말과 보던 자리가 그대로다 */
export function AdminHome({ session, content: { posts: saved, aboutSha }, calendar, onLogout, expire, renew, refresh, changeContent }: AdminHomeProps) {
  const written = useDrafts();
  const removals = useRemovals();
  const aboutDraft = useAboutDraft();
  const changes = [...toAboutChange(aboutDraft, aboutSha), ...toChanges(saved, written, removals)];
  // 지우기로 한 글은 발행하기 전에도 목록에서 뺀다
  const removed = new Set(changes.filter(({ kind }) => kind === "delete").map(({ id }) => id));
  const posts = saved.filter(({ file }) => !removed.has(file));
  const drafts = written.filter(({ id }) => !removed.has(id));
  const route = useRoute();
  const target = findTarget(route.screen === "edit" ? route.id : null, posts, drafts);
  const isList = !target && route.screen !== "changes" && route.screen !== "about";
  const publisher = usePublish({ posts: saved, token: session.token, renew, refresh, onContent: changeContent, onExpire: expire });
  const rows = toRows(posts, drafts);
  const [lastId, setLastId] = useState<string>();
  if (target && target.id !== lastId) setLastId(target.id);
  useEffect(() => {
    photoStore.sweep([...draftStore.all(), ...aboutStore.all()].map(({ id }) => id)).catch(() => {});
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
              <AccountStatus login={session.login} />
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
          openPart={route.screen === "edit" ? route.part : undefined}
          posts={posts}
          drafts={drafts}
          token={session.token}
          account={account}
          onNew={openNew}
          onExpire={expire}
          changeCount={changes.length}
        />
      )}
      {route.screen === "about" && (
        <AboutScreen
          sha={aboutSha}
          draft={aboutDraft}
          calendar={calendar}
          postCount={saved.filter(({ status }) => status === "published").length}
          token={session.token}
          account={account}
          changeCount={changes.length}
          editPath={last && editPath(last)}
          onExpire={expire}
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
