"use client";

import Link from "next/link";
import { MarkdownIcon } from "@/components/icons";
import { useCurrentPath } from "@/hooks/use-navigation";
import type { ExplorerFolder, ExplorerPost } from "@/lib/posts/explorer-tree";
import { findPost, samePath } from "@/lib/posts/find";
import { originalPath } from "@/lib/posts/translation";
import { cn } from "@/lib/utils";
import { FolderTree, TREE_ROW, useOpenFolders } from "./folder-tree";

/** 보고 있는 글의 폴더가 펼쳐진 탐색기 */
export function useExplorer(folders: ExplorerFolder[]) {
  const pathname = useCurrentPath();
  return useOpenFolders(pathname, findPost(folders, pathname)?.path ?? []);
}

type TreeProps = {
  folders: ExplorerFolder[];
  open: Set<string>;
  onToggle: (key: string) => void;
  onNavigate?: () => void;
};

export const ExplorerTree = ({ onNavigate, ...tree }: TreeProps) => (
  <FolderTree {...tree} renderPost={(post, indent) => <PostRow key={post.url} post={post} indent={indent} onNavigate={onNavigate} />} />
);

function PostRow({ post, indent, onNavigate }: { post: ExplorerPost; indent: number; onNavigate?: () => void }) {
  const current = samePath(originalPath(post.url), originalPath(useCurrentPath()));
  return (
    <Link
      href={post.url}
      prefetch={false}
      title={post.title}
      onClick={onNavigate}
      aria-current={current ? "page" : undefined}
      style={{ paddingLeft: indent }}
      className={cn(TREE_ROW, "transition-colors", current ? "bg-selected text-text-strong" : "hover:bg-hover active:bg-selected")}
    >
      <MarkdownIcon />
      <span className="truncate">{post.title}</span>
    </Link>
  );
}
