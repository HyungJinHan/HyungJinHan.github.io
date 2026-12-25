import { useTranslation } from "react-i18next";
import { TagLink } from "@/components/post/tag-link";
import { Button } from "@/components/ui/button";

const ROWS = [
  [44, 86],
  [36, 92],
  [28, 78],
  [50, 88],
  [40, 64],
];

export function SearchLoading() {
  const { t } = useTranslation();
  return (
    <div role="status" aria-label={t("검색하는 중")} className="animate-late-in">
      {ROWS.map(([title, excerpt]) => (
        <div key={title} className="py-3 lg:px-2.5 lg:py-[11px]">
          <div className="skeleton h-[15px]" style={{ width: `${title}%` }} />
          <div className="my-2.5 flex gap-5">
            <div className="skeleton h-[11px] w-[120px]" />
            <div className="skeleton h-[11px] w-[90px]" />
          </div>
          <div className="skeleton h-[11px]" style={{ width: `${excerpt}%` }} />
        </div>
      ))}
    </div>
  );
}

type SearchEmptyProps = { query: string; tags: string[]; onNavigate: () => void };

export function SearchEmpty({ query, tags, onNavigate }: SearchEmptyProps) {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-full flex-col justify-center py-14 text-center lg:px-4 lg:pt-[30px] lg:pb-[26px]">
      <div aria-hidden="true" className="squiggle mx-auto max-w-full truncate pb-[7px] font-mono text-[22px] font-bold text-text-dim lg:text-xl">
        {query}
      </div>
      <p className="mt-4 mb-1 text-lg font-medium text-text-strong lg:text-base">{t("«{{query}}»에 맞는 글이 없습니다.", { query })}</p>
      <p className="mb-5 text-sm text-text-dim">{t("낱말을 줄이거나 태그로 찾아보세요.")}</p>
      <div onClick={onNavigate} className="flex flex-wrap justify-center gap-2">
        {tags.map((name) => (
          <TagLink key={name} name={name} className="px-3 py-2.5 text-sm lg:px-[9px] lg:py-[5px] lg:text-xs" />
        ))}
      </div>
    </div>
  );
}

export function SearchFailed({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-full flex-col items-center justify-center py-10 text-center">
      <p className="mb-4 font-medium text-text-strong">{t("글 목록을 불러오지 못했습니다.")}</p>
      <Button onClick={onRetry}>{t("다시 시도")}</Button>
    </div>
  );
}
