"use client";

import { useTranslation } from "react-i18next";
import { EditorPage } from "@/components/editor/editor-page";
import { ShowOutline } from "@/components/editor/outline";
import { useShell } from "@/components/editor/shell-context";
import { FolderIcon, Icon, MarkdownIcon } from "@/components/icons";
import { CodeLine, Declare, HomeCode, POSTS_START } from "@/components/post/home-code";
import { MinimapStrip } from "@/components/post/minimap-strip";
import { PopularTags } from "@/components/post/popular-tags";
import { DetailSection } from "@/components/section/detail";
import { SectionTitle } from "@/components/section/section-title";
import { describePage, samePath } from "@/lib/posts/find";
import { Bone } from "./bone";
import { PageIcon } from "./page-icon";
import { PostSkeleton } from "./post-skeleton";

/** 제목과 설명의 길이 (%) */
const ROWS_AT_HOME = [
  [52, 78],
  [44, 40],
  [26, 46],
  [50, 52],
  [56, 60],
];
const ROWS = [62, 48, 56, 44, 50, 22, 24, 30, 34];

/** 이미 아는 것(탭 · 위치 · 제목)은 바로 보이고 받아야 하는 것만 뼈대로 둔다 */
export function PageSkeleton({ path }: { path: string }) {
  const { t } = useTranslation();
  const { folders } = useShell();
  const { kind, icon, title, crumbs } = describePage(path, folders);
  const aside = { home: <PopularTags />, section: <PopularTags />, detail: <FactsSkeleton />, post: undefined }[kind];
  return (
    <EditorPage title={title} isHome={kind === "home"} icon={<PageIcon name={icon} />} crumbs={crumbs} aside={aside} minimap={kind === "post" && <MinimapStrip />} isLoading>
      <div role="status" aria-label={t("불러오는 중")}>
        {kind === "home" && <HomeSkeleton isFirst={samePath(path, "/")} />}
        {kind === "post" && (
          <>
            <ShowOutline items="loading" />
            <PostSkeleton />
          </>
        )}
        {kind === "detail" && <DetailSkeleton title={title} icon={icon} />}
        {kind === "section" && (
          <>
            <SectionTitle>{title}</SectionTitle>
            <RowsSkeleton />
          </>
        )}
      </div>
    </EditorPage>
  );
}

const HomeSkeleton = ({ isFirst }: { isFirst: boolean }) => {
  const start = isFirst ? POSTS_START : 1;
  return (
    <>
      {isFirst && <HomeCode lens={<div className="skeleton h-3 w-[220px]" />} />}
      <CodeLine number={start}>
        <Declare name={isFirst ? "recentPosts" : "posts"} type={isFirst ? "Recent" : "Post"} open="[" />
      </CodeLine>
      {ROWS_AT_HOME.map(([title, text], index) => (
        <div key={title} className="flex items-center gap-3 py-2 pr-2 sm:gap-6 sm:py-[7px] sm:pr-3">
          <div className="min-w-0 flex-1">
            <div className="code-indent flex h-5 items-center">
              <Bone className="h-3 w-[180px]" />
            </div>
            <div data-line={start + 1 + index * 2} className="code-line code-indent leading-[26px] sm:leading-7">
              <Bone className="inline-block h-4 align-middle" width={title} />
            </div>
            <div data-line={start + 2 + index * 2} className="code-line code-indent leading-[22px] sm:leading-6">
              <Bone className="inline-block h-3 align-middle" width={text} />
            </div>
          </div>
          <Bone className="h-[52px] w-19 shrink-0 rounded sm:h-[66px] sm:w-30" />
        </div>
      ))}
    </>
  );
};

const DetailSkeleton = ({ title, icon }: { title: string; icon: Parameters<typeof PageIcon>[0]["name"] }) => (
  <>
    <div className="flex items-start gap-4 pb-4 lg:items-center lg:gap-[26px] lg:pb-[22px]">
      <div className="flex size-18 shrink-0 items-center justify-center rounded-lg bg-selected lg:size-32">
        <span className="max-lg:scale-[.56]">
          {icon === "folder" && <FolderIcon size={64} />}
          {icon === "tag" && <Icon name="tag" size={64} strokeWidth={1.4} className="text-link" />}
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[23px] leading-[1.3] font-bold text-heading lg:text-[28px]">{title}</div>
        <Bone className="mt-3 mb-4 h-3 max-w-[260px]" width={70} />
        <Bone className="h-3.5" width={64} />
      </div>
    </div>
    <div className="mb-[18px] h-[46px] border-b lg:mb-[22px] lg:h-[38px]" />
    <RowsSkeleton />
  </>
);

const FactsSkeleton = () => {
  const { t } = useTranslation();
  return (
    <DetailSection title={t("정보", { context: "facts" })}>
      <div className="space-y-[18px] pt-1">
        {[44, 78, 78, 104].map((width, index) => (
          <div key={index} className="flex justify-between">
            <Bone className="h-2.5 w-12" />
            <div className="skeleton h-2.5" style={{ width }} />
          </div>
        ))}
      </div>
    </DetailSection>
  );
};

const RowsSkeleton = () => (
  <div className="-mt-2 divide-y border-b">
    {ROWS.map((width) => (
      <div key={width} className="flex h-16 items-center gap-3 lg:h-[42px] lg:px-2">
        <MarkdownIcon size={11} />
        <div className="flex-1">
          <Bone className="h-3.5" width={width} />
        </div>
        <Bone className="h-3 w-[74px]" />
      </div>
    ))}
  </div>
);
