import type { ReactNode } from "react";
import { EditorPage } from "@/components/editor/editor-page";
import { Icon } from "@/components/icons";
import { PopularTags } from "@/components/post/popular-tags";
import { navigation } from "@/config/navigation";

type SectionPageProps = { href: string; children: ReactNode };

/** 왼쪽 메뉴의 한 화면 (카테고리 · 태그 · 아카이브) */
export function SectionPage({ href, children }: SectionPageProps) {
  const { label, icon } = navigation.find((item) => item.href === href)!;
  return (
    <EditorPage title={label} icon={<Icon name={icon} size={14} />} crumbs={[{ label }]} aside={<PopularTags />}>
      <h1 className="mb-[18px] text-2xl leading-[1.3] font-medium text-heading lg:mb-6 lg:text-[28px]">{label}</h1>
      {children}
    </EditorPage>
  );
}
