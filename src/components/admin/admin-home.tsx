"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { PostCount } from "@/components/terminal/command-line";
import { useAdminSide } from "@/hooks/use-admin-side";
import { useDrafts, useAboutDraft, useBlogDraft, useRemovals, useVisibilities } from "@/hooks/use-drafts";
import { useIsDesktop } from "@/hooks/use-media";
import { useScrollMemory } from "@/hooks/use-scroll-memory";
import { useTemplateUpdate } from "@/hooks/use-template-update";
import { usePublish } from "@/hooks/use-publish";
import { useRoute } from "@/hooks/use-route";
import type { Session } from "@/lib/admin/auth";
import { toStarterDeletion } from "@/lib/admin/discard";
import { originalOf, startFrom, toChoices } from "@/lib/admin/starters";
import { removedFiles, toChanges, toAboutChange, toBlogChange } from "@/lib/admin/changes";
import type { Content } from "@/lib/admin/content";
import { ABOUT_ID, BLOG_ID, createId, createStarterId, isStarter, draftStore, aboutStore, blogStore } from "@/lib/admin/drafts";
import { photoStore } from "@/lib/admin/photos/store";
import type { RepoFile } from "@/lib/admin/github";
import type { ManagedPost } from "@/lib/admin/posts";
import { editPath, startPath } from "@/lib/admin/route";
import { findTarget, toRows } from "@/lib/admin/rows";
import type { Calendar } from "@/lib/archive/calendar";
import { AboutScreen } from "./about/about-screen";
import { AdminShell } from "./admin-shell";
import { BlogScreen } from "./blog/blog-screen";
import { Changes } from "./changes/changes";
import { ProgressDock } from "./changes/upload-progress";
import { ConfirmDialog, type Confirm } from "./confirm-dialog";
import { ContactScreen } from "./contact/contact-screen";
import { AccountStatus } from "./demo-badge";
import { EditScreen } from "./editor/edit-screen";
import { PostSidebar } from "./editor/post-sidebar";
import { ListScreen } from "./list-screen";
import { NewPostDialog } from "./new-post-dialog";
import { ReleasesScreen } from "./news/releases-screen";
import { useTemplateNews } from "./news/template-news";
import { PostList } from "./post-list";
import { DoneToast } from "./update/done-toast";
import { UpdateScreen } from "./update/update-screen";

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

const openBlank = () => {
  location.hash = editPath(createId());
};
const openStarter = () => {
  location.hash = editPath(createStarterId());
};

/** 목록은 글을 고치는 동안에도 남겨 두어 돌아왔을 때 찾던 말과 보던 자리가 그대로다 */
export function AdminHome({ session, content: { posts: saved, aboutSha, blogSha, samples, starters }, calendar, onLogout, expire, renew, refresh, changeContent }: AdminHomeProps) {
  const { t, i18n } = useTranslation();
  const written = useDrafts();
  const removals = useRemovals();
  const visibilities = useVisibilities();
  const aboutDraft = useAboutDraft();
  const blogDraft = useBlogDraft();
  const changes = [...toChanges([...saved, ...starters], written, removals, visibilities), ...toAboutChange(aboutDraft, aboutSha), ...toBlogChange(blogDraft, blogSha)];
  // 지우기로 한 글은 올리기 전에도 목록에서 뺀다
  const removed = new Set(changes.flatMap(removedFiles));
  const visibility = changes.find((change) => change.kind === "visibility");
  const switched = new Set(visibility?.posts.map(({ file }) => file));
  const posts = saved
    .filter(({ file }) => !removed.has(file))
    .map((post): ManagedPost => (visibility && switched.has(post.file) ? { ...post, status: visibility.published ? "published" : "private" } : post));
  const drafts = written.filter(({ id }) => !removed.has(id) && !isStarter(id));
  const starterDrafts = written.filter(({ id }) => !removed.has(id) && isStarter(id));
  const keptStarters = starters.filter(({ file }) => !removed.has(originalOf(file)));
  const choices = toChoices(keptStarters, starterDrafts, i18n.language);
  const [isChoosing, setChoosing] = useState(false);
  const [deleting, setDeleting] = useState<Confirm | null>(null);
  const openNew = choices.length ? () => setChoosing(true) : openBlank;
  const route = useRoute();
  const target = findTarget(route.screen === "edit" ? route.id : null, [...posts, ...keptStarters], [...drafts, ...starterDrafts]);
  const start = route.screen === "edit" ? choices.find(({ id }) => id === route.from)?.document : undefined;
  const isList = !target && !["changes", "commit", "update", "about", "blog", "contact", "releases"].includes(route.screen);
  const publisher = usePublish({ posts: saved, token: session.token, renew, refresh, onContent: changeContent, onExpire: expire });
  const isUpdate = route.screen === "update";
  const { installed } = useTemplateNews();
  const { side } = useAdminSide();
  const isWide = useIsDesktop();
  const changesScreen = route.screen === "changes" || route.screen === "commit" ? route.screen : undefined;
  // 업데이트 화면의 «변경 사항»에는 업데이트로 바뀔 것이 나온다
  const hasChanges = changesScreen !== undefined || (isWide && side === "changes" && !isUpdate);
  /** 옆 칸에서 올릴 것. 고치고 있는 화면을 따라간다 */
  const reviewed = route.screen === "changes" ? route.id : (target?.id ?? { about: ABOUT_ID, blog: BLOG_ID }[route.screen as string] ?? "");
  const updater = useTemplateUpdate({ isOpen: isUpdate, isStatusOpen: hasChanges, sample: isUpdate ? route.sample : undefined, installed, token: session.token, renew, onExpire: expire });
  const rows = toRows(posts, drafts);
  const untouched = rows.filter(({ id, sha, changed }) => !changed && samples.some((file) => file.path === id && file.sha === sha));
  useEffect(() => {
    photoStore.sweep([...draftStore.all(), ...aboutStore.all(), ...blogStore.all()].map(({ id }) => id)).catch(() => {});
  }, []);
  const list = useScrollMemory(isList);

  const account = { login: session.login, onLogout };
  return (
    <PostCount value={posts.length}>
      <ProgressDock publisher={publisher} updater={updater} changes={changes} hasOwn={route.screen === "changes" || isUpdate}>
        <PostSidebar target={target ?? undefined} posts={posts} drafts={drafts} isHidden={side !== "files"} onNew={openNew} />
        <div ref={list} hidden={!isList}>
          <AdminShell
            account={account}
            screen="list"
            changeCount={changes.length}
            status={
              <>
                <AccountStatus login={session.login} />
                <span className="ml-auto">{t("글 {{count}}개", { count: posts.length })}</span>
              </>
            }
          >
            <ListScreen account={account} onNew={openNew} onStarter={choices.length ? undefined : openStarter} changeCount={changes.length}>
              <PostList rows={rows} samples={untouched} removedSamples={changes.find((change) => change.kind === "samples")} visibility={visibility} drafts={drafts} token={session.token} onNew={openNew} onStarter={choices.length ? undefined : openStarter} onExpire={expire} />
            </ListScreen>
          </AdminShell>
        </div>
        {target && (
          <EditScreen
            // 옆 칸의 «채우기»로 온 곳은 새로 열어야 간다
            key={`${target.id} ${(route.screen === "edit" && route.part) || ""}`}
            target={target}
            openPart={route.screen === "edit" ? route.part : undefined}
            find={route.screen === "edit" ? route.find : undefined}
            start={start && startFrom(start)}
            posts={posts}
            drafts={drafts}
            token={session.token}
            account={account}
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
            posts={posts}
            token={session.token}
            account={account}
            changeCount={changes.length}
            onExpire={expire}
          />
        )}
        {route.screen === "blog" && (
          <BlogScreen
            sha={blogSha}
            draft={blogDraft}
            token={session.token}
            account={account}
            changeCount={changes.length}
            postCount={posts.length}
            onExpire={expire}
          />
        )}
        {route.screen === "contact" && (
          <ContactScreen isList={route.isList} account={account} installed={installed} changeCount={changes.length} postCount={posts.length} />
        )}
        {route.screen === "releases" && (
          <ReleasesScreen version={route.version} account={account} token={session.token} changeCount={changes.length} postCount={posts.length} />
        )}
        {isUpdate && (
          <UpdateScreen updater={updater} account={account} changeCount={changes.length} postCount={posts.length} />
        )}
        {hasChanges && (
          <Changes
            screen={changesScreen}
            id={reviewed}
            sha={route.screen === "commit" ? route.sha : undefined}
            changes={changes}
            posts={saved}
            token={session.token}
            account={account}
            publisher={publisher}
            updater={updater}
            installed={installed}
            refresh={refresh}
            onExpire={expire}
          />
        )}
        <NewPostDialog
          open={isChoosing}
          choices={choices}
          onStart={(choice) => {
            setChoosing(false);
            if (choice) location.hash = startPath(createId(), choice.id);
            else openBlank();
          }}
          onDelete={(choice) => setDeleting(toStarterDeletion(choice))}
          onClose={() => setChoosing(false)}
        />
        <ConfirmDialog confirm={deleting} onClose={() => setDeleting(null)} />
        {/* 글을 쓰는 중에는 미룬다 */}
        {updater.finished && !target && <DoneToast finished={updater.finished} onCelebrated={updater.celebrated} onClose={updater.dismiss} />}
      </ProgressDock>
    </PostCount>
  );
}
