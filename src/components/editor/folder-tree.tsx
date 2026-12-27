"use client";

import { useState, type ReactNode } from "react";
import { FolderIcon, Icon } from "@/components/icons";
import { Collapse } from "@/components/ui/collapse";
import type { ExplorerFolder } from "@/lib/posts/explorer-tree";
import { cn } from "@/lib/utils";

export const TREE_ROW = "flex h-11 w-full items-center gap-[7px] pr-3.5 text-left text-[15px] lg:h-6 lg:text-[13px]";
const INDENT = { base: 16, step: 12, post: 18 };

/** ["CS", "OOP"] → ["CS", "CS/OOP"] */
export const ancestors = (path: string[]) => path.map((_, index) => path.slice(0, index + 1).join("/"));

/** current 가 바뀌면 그 글이 든 폴더(path)를 펼친다 */
export function useOpenFolders(current: string, path: string[]) {
  const [state, setState] = useState(() => ({ current, open: new Set(ancestors(path)) }));
  if (state.current !== current) setState({ current, open: new Set([...state.open, ...ancestors(path)]) });

  const setOpen = (open: Set<string>) => setState({ current, open });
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

type TreeProps<T> = {
  folders: ExplorerFolder<T>[];
  open: Set<string>;
  onToggle: (key: string) => void;
  renderPost: (post: T, indent: number) => ReactNode;
  /** 안에 고친 글이 있는 폴더(CS/OOP)에 붙이는 표시 */
  markOf?: (key: string) => ReactNode;
};

export function FolderTree<T>(props: TreeProps<T>) {
  return props.folders.map((folder) => <Folder key={folder.name} {...props} folder={folder} parent="" depth={0} />);
}

type FolderProps<T> = TreeProps<T> & { folder: ExplorerFolder<T>; parent: string; depth: number };

function Folder<T>({ folder, parent, depth, ...tree }: FolderProps<T>) {
  const key = parent ? `${parent}/${folder.name}` : folder.name;
  const open = tree.open.has(key);
  const mark = tree.markOf?.(key);
  const indent = INDENT.base + depth * INDENT.step;
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => tree.onToggle(key)}
        style={{ paddingLeft: indent }}
        className={cn(TREE_ROW, "transition-colors hover:bg-hover active:bg-selected")}
      >
        <Icon name="chevron" size={12} className={cn("shrink-0 text-text-dim transition-transform", open && "rotate-90")} />
        <FolderIcon />
        <span className={cn("flex-1 truncate", mark && "text-syntax-number")}>{folder.label ?? folder.name}</span>
        {mark}
        <span className="text-sm text-text-dim lg:text-xs">{folder.count}</span>
      </button>
      <Collapse open={open}>
        {folder.folders.map((child) => (
          <Folder key={child.name} {...tree} folder={child} parent={key} depth={depth + 1} />
        ))}
        {folder.posts.map((post) => tree.renderPost(post, indent + INDENT.step + INDENT.post))}
      </Collapse>
    </div>
  );
}
