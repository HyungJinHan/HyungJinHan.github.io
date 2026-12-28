import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { diffLines, type DiffLine } from "@/lib/admin/diff";
import type { TextChange } from "@/lib/admin/plan";
import { cn } from "@/lib/utils";

const STYLE = {
  same: { mark: "", label: "", color: "" },
  add: { mark: "+", label: "넣은 줄", color: "bg-[color-mix(in_srgb,var(--code)_18%,var(--editor))]" },
  remove: { mark: "-", label: "뺀 줄", color: "bg-[color-mix(in_srgb,var(--hash)_18%,var(--editor))]" },
};

/** 정보 화면은 파일이 둘이라, 달라진 파일마다 이름을 붙인다 */
export function Differences({ texts }: { texts: TextChange[] }) {
  if (texts.length === 1) return <DiffView {...texts[0]} />;
  const changed = texts.filter(({ before, after }) => before !== after);
  if (!changed.length) return <DiffView before="" after="" />;
  return changed.map(({ path, before, after }) => (
    <section key={path} className="not-first-of-type:mt-6">
      <h3 className="flex items-center gap-2 px-4 pb-2 font-mono text-[13px] text-text-strong lg:px-5">{path.slice(path.lastIndexOf("/") + 1)}</h3>
      <DiffView before={before} after={after} />
    </section>
  ));
}

export function DiffView({ before, after }: { before: string; after: string }) {
  const chunks = useMemo(() => diffLines(before, after), [before, after]);
  return <DiffChunks chunks={chunks} />;
}

export function DiffChunks({ chunks }: { chunks: DiffLine[][] }) {
  const { t } = useTranslation();
  if (!chunks.length) return <p className="px-4 text-sm text-text-dim lg:px-5">{t("달라진 부분이 없습니다.")}</p>;
  return (
    <div className="font-mono text-[13px] leading-[26px] lg:text-sm lg:leading-[26px]">
      {chunks.map((lines, index) => (
        <div key={index} className={cn(index > 0 && "mt-3 border-t border-dashed pt-3")}>
          {lines.map((line, row) => (
            <Line key={row} {...line} />
          ))}
        </div>
      ))}
    </div>
  );
}

function Line({ kind, text, number }: DiffLine) {
  const { t } = useTranslation();
  const { mark, label, color } = STYLE[kind];
  return (
    <div className={cn("flex min-h-[26px]", color)}>
      <span aria-hidden="true" className="w-[38px] shrink-0 pr-3 text-right text-line-number tabular-nums select-none lg:w-14">
        {number}
      </span>
      <span aria-hidden="true" className="w-5 shrink-0 text-text-strong select-none">
        {mark}
      </span>
      <span className="min-w-0 flex-1 pr-4 wrap-anywhere whitespace-pre-wrap">
        {label && <span className="sr-only">{t(label)} </span>}
        {text}
      </span>
    </div>
  );
}
