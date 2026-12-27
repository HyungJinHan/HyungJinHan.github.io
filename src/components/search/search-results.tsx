import Link from "next/link";
import { useTranslation } from "react-i18next";
import { Icon, type IconName } from "@/components/icons";
import { Marked } from "@/components/ui/marked";
import type { SearchResult } from "@/lib/search/match";
import { cn } from "@/lib/utils";

type SearchResultsProps = {
  id: string;
  results: SearchResult[];
  /** 색을 입힐 낱말 */
  words: string[];
  active: number;
  optionId: (index: number) => string;
  onActive: (index: number) => void;
  onNavigate: () => void;
};

export function SearchResults({ id, results, words, active, optionId, onActive, onNavigate }: SearchResultsProps) {
  const { t } = useTranslation();
  return (
    <div id={id} role="listbox" aria-label={t("검색 결과")}>
      {results.map(({ title, url, categories, tags, excerpt }, index) => (
        <Link
          key={url}
          id={optionId(index)}
          role="option"
          aria-selected={index === active}
          href={url}
          prefetch={false}
          tabIndex={-1}
          onClick={onNavigate}
          onMouseMove={() => index !== active && onActive(index)}
          className={cn(
            "block py-2.5 text-sm leading-normal text-text-dim active:bg-selected lg:rounded lg:px-2.5 lg:py-[9px] lg:text-xs lg:text-text",
            index === active && "lg:bg-selected",
          )}
        >
          <span className="block text-base font-medium text-text-strong lg:text-sm">
            <Marked text={title} words={words} />
          </span>
          <span className="block lg:my-0.5 lg:flex lg:gap-5">
            <Names icon="folder" names={categories} words={words} />
            <Names icon="tag" names={tags} words={words} />
          </span>
          <span className="block truncate">
            <Marked text={excerpt} words={words} />
          </span>
        </Link>
      ))}
    </div>
  );
}

function Names({ icon, names, words }: { icon: IconName; names: string[]; words: string[] }) {
  if (names.length === 0) return null;
  return (
    <span className="flex min-w-0 items-center gap-1.5">
      <Icon name={icon} size={13} className="shrink-0" />
      <span className="truncate">
        <Marked text={names.join(", ")} words={words} />
      </span>
    </span>
  );
}
