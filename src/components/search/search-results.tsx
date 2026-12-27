import Link from "next/link";
import { useTranslation } from "react-i18next";
import { Icon, type IconName } from "@/components/icons";
import { Marked } from "@/components/ui/marked";
import { termPath, type TermName } from "@/lib/posts/terms";
import type { SearchResult } from "@/lib/search/match";
import { cn } from "@/lib/utils";

export const TERM_LABEL: Record<TermName["kind"], string> = { category: "카테고리", tag: "태그" };
const TERMS_FIRST = 2;

/** 글과 함께 보일 때는 카테고리와 태그를 두 개씩만 */
export const firstTerms = (terms: TermName[]) =>
  (["category", "tag"] as const).flatMap((kind) => terms.filter((term) => term.kind === kind).slice(0, TERMS_FIRST));

type SearchResultsProps = {
  id: string;
  /** 글보다 앞에 보이는 카테고리와 태그 */
  terms: TermName[];
  results: SearchResult[];
  /** 색을 입힐 낱말 */
  words: string[];
  active: number;
  optionId: (index: number) => string;
  onActive: (index: number) => void;
  onNavigate: () => void;
};

export function SearchResults({ id, terms, results, words, active, optionId, onActive, onNavigate }: SearchResultsProps) {
  const { t } = useTranslation();
  const option = (index: number) => ({
    id: optionId(index),
    role: "option",
    "aria-selected": index === active,
    prefetch: false,
    tabIndex: -1,
    onClick: onNavigate,
    onMouseMove: () => index !== active && onActive(index),
  });
  return (
    <div id={id} role="listbox" aria-label={t("검색 결과")}>
      {terms.map(({ kind, name, label, count }, index) => (
        <Link
          key={kind + name}
          href={termPath({ kind, name })}
          {...option(index)}
          className={cn("flex h-11 items-center gap-2.5 text-sm text-text-dim active:bg-selected lg:h-8 lg:rounded lg:px-2.5 lg:text-xs", index === active && "lg:bg-selected")}
        >
          <Icon name={kind} size={15} />
          <span className="min-w-0 truncate text-base text-text-strong lg:text-sm">
            <Marked text={label} words={words} />
          </span>
          <span className="shrink-0">{t("글 {{count}}", { count })}</span>
          {terms[index - 1]?.kind !== kind && <span className="ml-auto shrink-0 text-link">{t(TERM_LABEL[kind])}</span>}
        </Link>
      ))}
      {terms.length > 0 && results.length > 0 && <div role="presentation" className="my-1.5 border-t" />}
      {results.map(({ title, url, categories, tags, excerpt }, order) => {
        const index = terms.length + order;
        return (
        <Link
          key={url}
          href={url}
          {...option(index)}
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
        );
      })}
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
