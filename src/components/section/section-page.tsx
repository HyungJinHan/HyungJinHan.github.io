import type { ReactNode } from "react";
import { EditorPage } from "@/components/editor/editor-page";
import { FolderIcon, Icon } from "@/components/icons";
import { PopularTags } from "@/components/post/popular-tags";
import { PostTable } from "./post-table";
import { navigation } from "@/config/navigation";
import type { Term } from "@/lib/posts";

type SectionPageProps = { href: string; children: ReactNode };

/** 왼쪽 메뉴의 한 화면 (카테고리 · 태그 · 아카이브 · 정보) */
export function SectionPage({ href, children }: SectionPageProps) {
  const { label, icon } = navigation.find((item) => item.href === href)!;
  return (
    <EditorPage title={label} icon={<Icon name={icon} size={14} />} crumbs={[{ label }]} aside={<PopularTags />}>
      <Heading>{label}</Heading>
      {children}
    </EditorPage>
  );
}

/** 카테고리 하나, 태그 하나의 글 목록 */
export function TermPage({ kind, term }: { kind: "category" | "tag"; term: Term }) {
  const parent = navigation.find((item) => item.icon === kind)!;
  const isTag = kind === "tag";
  return (
    <EditorPage
      title={term.name}
      icon={<Icon name={isTag ? "tag" : "folder"} size={14} />}
      crumbs={[{ label: parent.label, href: parent.href }, { label: term.name }]}
      aside={<PopularTags />}
    >
      <Heading>
        {isTag ? <Icon name="tag" size={22} className="shrink-0 text-text-dim" /> : <FolderIcon size={24} />}
        <span className="min-w-0">{term.name}</span>
        <span className="text-base font-normal text-text-dim lg:text-lg">{term.posts.length}</span>
      </Heading>
      <PostTable posts={term.posts} />
    </EditorPage>
  );
}

function Heading({ children }: { children: ReactNode }) {
  return (
    <h1 className="mb-[18px] flex items-center gap-2.5 text-2xl leading-[1.3] font-medium text-heading lg:mb-6 lg:text-[28px]">
      {children}
    </h1>
  );
}
