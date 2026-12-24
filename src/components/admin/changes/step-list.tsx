import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { isDemo } from "@/lib/admin/demo";
import { cn } from "@/lib/utils";

const STEPS = [
  { step: "save", name: "GitHub에 저장" },
  { step: "build", name: "블로그 새로 만들기" },
  { step: "site", name: "사이트에 반영" },
];

export const STATUS = {
  wait: { label: "대기", color: "text-text-dim", dot: "" },
  run: { label: "진행 중", color: "text-link", dot: "animate-pulse" },
  done: isDemo ? { label: "체험", color: "text-syntax-number", dot: "bg-current" } : { label: "완료", color: "text-code", dot: "bg-current" },
  fail: { label: "실패", color: "text-hash", dot: "bg-current" },
};

/** 한 줄로 줄인 상태 */
export type Status = { state: keyof typeof STATUS; text: string };

/** 진행 상황의 앞에 붙는 동그라미 */
export const Dot = ({ className }: { className?: string }) => <span aria-hidden="true" className={cn("size-[9px] shrink-0 rounded-full border-[1.5px] border-current", className)} />;

export const Note = ({ children }: { children: ReactNode }) => <div className="mt-3.5 text-[13px] leading-relaxed text-text-dim">{children}</div>;

export type StepsAt = { step: "save" | "build" | "site" | "done"; failure?: unknown };

/** 저장해서 블로그에 나올 때까지의 세 단계 */
export const StepList = ({ at }: { at: StepsAt | null }) => {
  const { t } = useTranslation();
  const current = !at ? -1 : at.step === "done" ? STEPS.length : STEPS.findIndex(({ step }) => step === at.step);
  return (
    <ol className="flex flex-col gap-3 text-[15px] lg:gap-2.5 lg:text-sm">
      {STEPS.map(({ step, name }, index) => {
        const { label, color, dot } = STATUS[index < current ? "done" : index > current ? "wait" : at?.failure ? "fail" : "run"];
        return (
          <li key={step} className="flex items-center gap-3">
            <Dot className={cn(color, dot)} />
            <span className="flex-1">{t(name)}</span>
            <span className={cn("text-[13px]", color)}>{t(label)}</span>
          </li>
        );
      })}
    </ol>
  );
};
