"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { FolderIcon, Icon, MarkdownIcon } from "@/components/icons";
import { Collapse } from "@/components/ui/collapse";
import type { ExplorerFolder, ExplorerPost } from "@/lib/posts/explorer";
import { cn } from "@/lib/utils";

const ROW = "flex h-11 w-full items-center gap-[7px] pr-3.5 text-left text-[15px] lg:h-6 lg:text-[13px]";
const INDENT = { base: 16, step: 12, post: 18 };

/** 한글 주소는 화면에 따라 %EA… 로도 온다 */
const samePath = (url: string, pathname: string) => decodeURI(url) === decodeURI(pathname);

export function findPost(folders: ExplorerFolder[], pathname: string): { post: ExplorerPost; path: string[] } | null {
  for (const folder of folders) {
    const post = folder.posts.find(({ url }) => samePath(url, pathname));
    if (post) return { post, path: [folder.name] };
    const inner = findPost(folder.folders, pathname);
    if (inner) return { post: inner.post, path: [folder.name, ...inner.path] };
  }
  return null;
}

/** ["CS", "OOP"] → ["CS", "CS/OOP"] */
const ancestors = (path: string[]) => path.map((_, index) => path.slice(0, index + 1).join("/"));

export function useOpenFolders(folders: ExplorerFolder[]) {
  const pathname = usePathname();
  const current = () => ancestors(findPost(folders, pathname)?.path ?? []);
  const [state, setState] = useState(() => ({ pathname, open: new Set(current()) }));
  // 다른 글로 옮기면 그 글이 든 폴더를 펼친다
  if (state.pathname !== pathname) setState({ pathname, open: new Set([...state.open, ...current()]) });

  const setOpen = (open: Set<string>) => setState({ pathname, open });
  return {
    open: state.open,
    toggle: (key: string) => {
      const next = new Set(state.open);
      if (!next.delete(key)) next.add(key);
      setOpen(next);
    },
    closeAll: () => setOpen(new Set()),
  };
}

type TreeProps = {
  folders: ExplorerFolder[];
  open: Set<string>;
  onToggle: (key: string) => void;
  onNavigate?: () => void;
};

export function ExplorerTree(props: TreeProps) {
  return props.folders.map((folder) => <Folder key={folder.name} {...props} folder={folder} parent="" depth={0} />);
}

type FolderProps = TreeProps & { folder: ExplorerFolder; parent: string; depth: number };

function Folder({ folder, parent, depth, ...tree }: FolderProps) {
  const key = parent ? `${parent}/${folder.name}` : folder.name;
  const open = tree.open.has(key);
  const indent = INDENT.base + depth * INDENT.step;
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => tree.onToggle(key)}
        style={{ paddingLeft: indent }}
        className={cn(ROW, "transition-colors hover:bg-hover active:bg-selected")}
      >
        <Icon name="chevron" size={12} className={cn("shrink-0 text-text-dim transition-transform", open && "rotate-90")} />
        <FolderIcon />
        <span className="flex-1 truncate">{folder.name}</span>
        <span className="text-sm text-text-dim lg:text-xs">{folder.count}</span>
      </button>
      <Collapse open={open}>
        {folder.folders.map((child) => (
          <Folder key={child.name} {...tree} folder={child} parent={key} depth={depth + 1} />
        ))}
        {folder.posts.map((post) => (
          <PostRow key={post.url} post={post} indent={indent + INDENT.step + INDENT.post} onNavigate={tree.onNavigate} />
        ))}
      </Collapse>
    </div>
  );
}

function PostRow({ post, indent, onNavigate }: { post: ExplorerPost; indent: number; onNavigate?: () => void }) {
  const current = samePath(post.url, usePathname());
  return (
    <Link
      href={post.url}
      prefetch={false}
      title={post.title}
      onClick={onNavigate}
      aria-current={current ? "page" : undefined}
      style={{ paddingLeft: indent }}
      className={cn(ROW, "transition-colors", current ? "bg-selected text-text-strong" : "hover:bg-hover active:bg-selected")}
    >
      <MarkdownIcon />
      <span className="truncate">{post.title}</span>
    </Link>
  );
}
