import { useMemo } from "react";
import { diffLines, type DiffLine } from "@/lib/admin/diff";
import { cn } from "@/lib/utils";

const STYLE = {
  same: { mark: "", label: "", color: "" },
  add: { mark: "+", label: "넣은 줄", color: "bg-[color-mix(in_srgb,var(--code)_18%,var(--editor))]" },
  remove: { mark: "-", label: "뺀 줄", color: "bg-[color-mix(in_srgb,var(--hash)_18%,var(--editor))]" },
};

export function DiffView({ before, after }: { before: string; after: string }) {
  const chunks = useMemo(() => diffLines(before, after), [before, after]);
  if (!chunks.length) return <p className="px-4 text-sm text-text-dim lg:px-5">달라진 부분이 없습니다.</p>;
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
        {label && <span className="sr-only">{label} </span>}
        {text}
      </span>
    </div>
  );
}
