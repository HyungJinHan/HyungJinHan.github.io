import { useTranslation } from "react-i18next";
import { isDemo } from "@/lib/admin/demo";
import { cn } from "@/lib/utils";

const STEPS = [
  { step: "save", name: "GitHub에 저장" },
  { step: "build", name: "블로그 새로 만들기" },
  { step: "site", name: "사이트에 반영" },
];

export const STATUS = {
  wait: { mark: "○", label: "대기", color: "text-text-dim" },
  run: { mark: "●", label: "진행 중", color: "text-link" },
  done: { mark: "✓", ...(isDemo ? { label: "체험", color: "text-syntax-number" } : { label: "완료", color: "text-syntax-string" }) },
  fail: { mark: "✕", label: "실패", color: "text-hash" },
};
type State = keyof typeof STATUS;

/** 한 줄로 줄인 상태 */
export type Status = { state: State; text: string };

/** 상태를 나타내는 글자 */
export const Mark = ({ state }: { state: State }) => (
  <span aria-hidden="true" className={cn("w-6 shrink-0", STATUS[state].color, state === "run" && "animate-pulse")}>
    {STATUS[state].mark}
  </span>
);

export type StepsAt = { step: "save" | "build" | "site" | "done"; failure?: unknown };

/** 저장해서 블로그에 나올 때까지의 세 단계 */
export const PublishStepList = ({ at: { step, failure } }: { at: StepsAt }) => (
  <StepList names={STEPS.map(({ name }) => name)} current={step === "done" ? STEPS.length : STEPS.findIndex((item) => item.step === step)} failed={Boolean(failure)} />
);

type StepListProps = { names: string[]; /** 지금 하는 단계의 차례 */ current: number; failed: boolean };

/** 터미널에 나온 것처럼 적은 단계 */
export function StepList({ names, current, failed }: StepListProps) {
  const { t } = useTranslation();
  return (
    <ol className="grid grid-cols-[auto_auto_1fr] font-mono text-sm leading-6">
      {names.map((name, index) => {
        const state = index < current ? "done" : index > current ? "wait" : failed ? "fail" : "run";
        return (
          <li key={name} className="contents">
            <Mark state={state} />
            <span className={cn("pr-6", state === "wait" && "text-text-dim")}>{t(name)}</span>
            <span className={STATUS[state].color}>{t(STATUS[state].label)}</span>
          </li>
        );
      })}
    </ol>
  );
}
