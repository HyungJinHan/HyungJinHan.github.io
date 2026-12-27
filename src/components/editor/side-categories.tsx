"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FolderIcon } from "@/components/icons";
import { Marked } from "@/components/ui/marked";
import { usePaged } from "@/components/ui/more";
import { useCurrentPath } from "@/hooks/use-navigation";
import type { ExplorerFolder } from "@/lib/posts/explorer-tree";
import { samePath } from "@/lib/posts/find";
import { categoryPath } from "@/lib/posts/paths";
import { foldersIn, postsIn } from "@/lib/posts/terms";
import { toWords } from "@/lib/search/match";
import { cn } from "@/lib/utils";
import { useShell } from "./shell-context";
import { SIDE_PLACE, SideFrame } from "./side-frame";
import { SideEmpty, SideFilter, SideRow } from "./side-list";

const labelOf = ({ label, name }: ExplorerFolder) => label ?? name;

/** 확장 프로그램 목록처럼 큰 카테고리마다 세 줄. 고른 것은 하위 카테고리를 펼친다 */
export function SideCategories() {
  const { t } = useTranslation();
  const { folders } = useShell();
  const path = useCurrentPath();
  const [query, setQuery] = useState("");
  const words = toWords(query);
  const isFound = (folder: ExplorerFolder) => words.every((word) => `${folder.name}\n${labelOf(folder)}`.toLowerCase().includes(word));
  // 찾을 때는 하위 카테고리도 큰 카테고리처럼 보인다
  const found = words.length ? foldersIn(folders).map(({ folder }) => folder).filter(isFound) : folders;
  const { shown, more } = usePaged(found, `side-categories:${words.join(" ")}`);
  return (
    <SideFrame title={t("카테고리")} className={SIDE_PLACE} head={<SideFilter label={t("카테고리 찾기")} value={query} onChange={setQuery} />}>
      <nav aria-label={t("카테고리")}>
        {shown.map((folder, index) => {
          const inner = foldersIn(folder.folders);
          const isOpen = !words.length && [folder, ...inner.map((item) => item.folder)].some(({ name }) => samePath(categoryPath(name), path));
          return (
            <div key={`${folder.name}-${index}`}>
              <CategoryCard folder={folder} words={words} isCurrent={samePath(categoryPath(folder.name), path)} />
              {isOpen &&
                inner.map(({ folder: child, depth }, order) => (
                  <SideRow key={`${child.name}-${order}`} href={categoryPath(child.name)} icon={<FolderIcon />} count={child.count} indent={34 + depth * 14}>
                    {labelOf(child)}
                  </SideRow>
                ))}
            </div>
          );
        })}
      </nav>
      {more}
      {found.length === 0 && <SideEmpty>{words.length ? t("찾는 카테고리가 없습니다.") : t("아직 쓴 카테고리가 없습니다.")}</SideEmpty>}
    </SideFrame>
  );
}

function CategoryCard({ folder, words, isCurrent }: { folder: ExplorerFolder; words: string[]; isCurrent: boolean }) {
  const { t } = useTranslation();
  const latest = postsIn(folder).reduce((a, b) => (b.date > a.date ? b : a));
  return (
    <Link
      href={categoryPath(folder.name)}
      prefetch={false}
      aria-current={isCurrent ? "page" : undefined}
      className={cn("flex items-center gap-3 px-3 py-2 text-[13px] transition-colors", isCurrent ? "bg-selected" : "hover:bg-hover active:bg-selected")}
    >
      <span className="flex size-9 shrink-0 items-center justify-center">
        <FolderIcon size={32} />
      </span>
      <span className="min-w-0 flex-1 leading-[18px]">
        <span className="block truncate font-bold text-text-strong">
          <Marked text={labelOf(folder)} words={words} />
        </span>
        <span className="block truncate">{folder.folders.map(labelOf).join(", ") || latest.title}</span>
        <span className="flex justify-between gap-2 text-xs leading-[18px] text-text-dim">
          <span className="truncate">{t("글 {{count}}", { count: folder.count })}</span>
          <time className="shrink-0">{latest.date}</time>
        </span>
      </span>
    </Link>
  );
}
