"use client";

import { useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { FolderTree, TREE_ROW, useOpenFolders } from "@/components/editor/folder-tree";
import { Icon, MarkdownIcon } from "@/components/icons";
import { titleOf } from "@/lib/admin/document";
import { isNew, isStarter, type Draft } from "@/lib/admin/drafts";
import type { ManagedPost } from "@/lib/admin/posts";
import { editPath } from "@/lib/admin/route";
import type { Target } from "@/lib/admin/rows";
import { buildExplorer } from "@/lib/posts/explorer-tree";
import { cn } from "@/lib/utils";

const TOOL = "flex size-7 items-center justify-center rounded transition-colors hover:text-text-strong";
const ROOT_INDENT = 16;

type PostSidebarProps = { target: Target; posts: ManagedPost[]; drafts: Draft[]; onNew: () => void };

export function PostSidebar({ target, posts, drafts, onNew }: PostSidebarProps) {
  const { t } = useTranslation();
  const folders = useMemo(() => buildExplorer(posts.toReversed().map((post) => ({ categories: post.categories, post }))), [posts]);
  const { open, toggle, closeAll } = useOpenFolders(target.id, target.post?.categories ?? []);
  const files = new Set(posts.map(({ file }) => file));
  const written = drafts.filter(({ id }) => !files.has(id)).map(({ id, document }) => ({ id, title: titleOf(document) }));
  // 아직 한 글자도 쓰지 않은 새 글
  const isEmpty = isNew(target.id) && !target.draft && !isStarter(target.id);
  const created = isEmpty ? [{ id: target.id, title: t("제목 없는 글") }, ...written] : written;

  return (
    <aside
      aria-label={t("글 탐색기")}
      className="hidden w-sidebar shrink-0 overflow-hidden border-r bg-shell transition-[width,visibility] duration-200 explorer-closed:invisible explorer-closed:w-0 explorer-closed:border-r-0 lg:block"
    >
      <div className="flex h-full w-sidebar flex-col">
        <div className="flex h-9 shrink-0 items-center pr-1.5 pl-4 text-[13px] text-text-dim">
          <span className="flex-1">{t("글 탐색기")}</span>
          <button type="button" aria-label={t("새 글 쓰기")} title={t("새 글 쓰기")} onClick={onNew} className={TOOL}>
            <Icon name="plus" size={16} />
          </button>
          <button type="button" aria-label={t("폴더 모두 접기")} title={t("폴더 모두 접기")} onClick={closeAll} className={TOOL}>
            <Icon name="collapse" size={16} />
          </button>
        </div>
        <div aria-hidden="true" className="px-4 pt-0.5 pb-1 text-[13px] font-bold">
          posts
        </div>
        <nav aria-label={t("글")} className="hover-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto pb-2">
          {/* 새 글은 카테고리를 정하기 전일 수 있어 폴더 위에 둔다 */}
          {created.map((item) => (
            <PostLink key={item.id} {...item} current={item.id === target.id} indent={ROOT_INDENT} isPrivate />
          ))}
          <FolderTree
            folders={folders}
            open={open}
            onToggle={toggle}
            renderPost={({ file, title, status }, indent) => (
              <PostLink key={file} id={file} title={title} current={file === target.id} indent={indent} isPrivate={status === "private"} />
            )}
          />
        </nav>
      </div>
    </aside>
  );
}

type PostLinkProps = { id: string; title: string; current: boolean; indent: number; isPrivate?: boolean };

function PostLink({ id, title, current, indent, isPrivate }: PostLinkProps) {
  const { t } = useTranslation();
  const link = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (current) link.current?.scrollIntoView({ block: "nearest" });
  }, [current]);
  return (
    <a
      ref={link}
      href={editPath(id)}
      title={title}
      aria-current={current ? "page" : undefined}
      style={{ paddingLeft: indent }}
      className={cn(TREE_ROW, "transition-colors", current ? "bg-selected text-text-strong" : "hover:bg-hover active:bg-selected")}
    >
      <MarkdownIcon />
      <span className="flex-1 truncate">{title}</span>
      {isPrivate && (
        <span role="img" aria-label={t("비공개")} className="text-text-dim">
          <Icon name="lock" size={12} />
        </span>
      )}
    </a>
  );
}
