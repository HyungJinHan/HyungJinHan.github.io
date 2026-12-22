"use client";

import { EditorPage } from "@/components/editor/editor-page";
import { useShell } from "@/components/editor/shell-context";
import { FolderIcon, Icon, MarkdownIcon } from "@/components/icons";
import { HomeHeader } from "@/components/post/home-header";
import { PopularTags } from "@/components/post/popular-tags";
import { DetailSection } from "@/components/section/detail";
import { SectionTitle } from "@/components/section/section-title";
import { describePage } from "@/lib/posts/find";
import { Bone } from "./bone";
import { PageIcon } from "./page-icon";
import { OutlineSkeleton, PostSkeleton } from "./post-skeleton";

const CARDS = [
  [52, 78],
  [44, 40],
  [26, 46],
  [50, 52],
  [56, 60],
];
const ROWS = [62, 48, 56, 44, 50, 22, 24, 30, 34];

/** 이미 아는 것(탭 · 위치 · 제목)은 바로 보이고 받아야 하는 것만 뼈대로 둔다 */
export function PageSkeleton({ path }: { path: string }) {
  const { folders } = useShell();
  const { kind, icon, title, crumbs } = describePage(path, folders);
  const aside = { home: <PopularTags />, section: <PopularTags />, detail: <FactsSkeleton />, post: <OutlineSkeleton /> }[kind];
  return (
    <EditorPage title={title} icon={<PageIcon name={icon} />} crumbs={crumbs} homeTab={kind === "post"} aside={aside} isLoading>
      <div role="status" aria-label="불러오는 중">
        {kind === "home" && <HomeSkeleton />}
        {kind === "post" && <PostSkeleton />}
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

const HomeSkeleton = () => (
  <>
    <HomeHeader />
    <div className="max-sm:space-y-4">
      {CARDS.map(([title, text]) => (
        <div
          key={title}
          className="overflow-hidden rounded-lg border bg-shell sm:flex sm:flex-row-reverse sm:items-center sm:gap-6 sm:rounded-none sm:border-0 sm:border-t sm:bg-transparent sm:px-3 sm:py-[18px]"
        >
          <Bone className="h-[188px] rounded-none sm:h-[76px] sm:w-36 sm:shrink-0 sm:rounded" />
          <div className="flex-1 px-4 pt-[18px] pb-5 sm:p-0">
            <Bone className="h-5" width={title} />
            <Bone className="my-3.5 h-3.5 sm:h-[13px]" width={text} />
            <div className="flex gap-5 sm:gap-7">
              <Bone className="h-3 w-[88px]" />
              <Bone className="h-3 w-[140px]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  </>
);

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

const FactsSkeleton = () => (
  <DetailSection title="정보">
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
