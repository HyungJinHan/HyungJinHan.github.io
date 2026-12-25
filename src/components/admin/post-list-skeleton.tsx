import { useTranslation } from "react-i18next";
import { Bone } from "@/components/state/bone";
import { cn } from "@/lib/utils";
import { PostListColumns, PostListHead } from "./post-list";
import { LIST, ROW, TOOLS } from "./post-list-style";

const WIDTHS = [26, 22, 58, 38, 30, 50, 54, 46, 34, 52, 40, 48, 36, 44];

export const PostListSkeleton = () => {
  const { t } = useTranslation();
  return (
    <div role="status" aria-label={t("글 목록을 불러오는 중")} className={LIST}>
      <PostListHead />
      <div className={TOOLS}>
        <div className="flex gap-1.5">
          <Bone className="h-10 w-[66px] lg:h-8" />
          <Bone className="h-10 w-[86px] lg:h-8" />
          <Bone className="h-10 w-[86px] lg:h-8" />
        </div>
        <Bone className="h-11 lg:h-8 lg:w-[300px]" />
      </div>
      <PostListColumns />
      {WIDTHS.map((width) => (
        <div key={width} className={cn(ROW, "flex h-[66px] flex-col justify-center gap-2.5 border-t px-4 lg:h-11")}>
          <Bone className="h-4 lg:h-3.5" width={width} />
          <Bone className="h-[11px] w-[170px] lg:h-3 lg:w-[100px]" />
          <Bone className="hidden h-3 w-[76px] lg:block" />
          <Bone className="hidden h-3 w-[46px] lg:block" />
        </div>
      ))}
    </div>
  );
};
