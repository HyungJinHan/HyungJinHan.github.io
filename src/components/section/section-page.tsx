import type { ReactNode } from "react";
import { EditorPage } from "@/components/editor/editor-page";
import { Icon } from "@/components/icons";
import { PopularTags } from "@/components/post/popular-tags";
import { navigation } from "@/config/navigation";
import { SectionTitle } from "./section-title";

type SectionPageProps = { href: string; children: ReactNode };

/** 왼쪽 메뉴의 한 화면 (카테고리 · 태그 · 아카이브) */
export function SectionPage({ href, children }: SectionPageProps) {
  const { label, icon } = navigation.find((item) => item.href === href)!;
  return (
    <EditorPage title={label} icon={<Icon name={icon} size={14} />} crumbs={[{ label }]} aside={<PopularTags />}>
      <SectionTitle>{label}</SectionTitle>
      {children}
    </EditorPage>
  );
}
