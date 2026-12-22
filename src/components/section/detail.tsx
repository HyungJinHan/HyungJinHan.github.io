import { Fragment, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type DetailHeaderProps = {
  icon: ReactNode;
  name: string;
  meta: string[];
  description: string;
  actions?: ReactNode;
};

/** 확장 프로그램 상세 화면의 머리: 큰 그림, 이름, 간단한 정보, 버튼 */
export function DetailHeader({ icon, name, meta, description, actions }: DetailHeaderProps) {
  return (
    <header className="grid grid-cols-[auto_1fr] items-start gap-x-4 gap-y-4 pb-4 lg:items-center lg:gap-x-[26px] lg:gap-y-3.5 lg:pb-[22px]">
      <div
        className={cn(
          "flex size-18 items-center justify-center overflow-hidden rounded-lg bg-selected lg:size-32",
          actions && "lg:row-span-2",
        )}
      >
        {icon}
      </div>
      <div className={cn("min-w-0", actions && "lg:self-end")}>
        <h1 className="text-[23px] leading-[1.3] font-bold text-heading lg:text-[28px]">{name}</h1>
        <p className="my-1.5 flex flex-wrap gap-x-2.5 gap-y-1 text-sm text-text-dim">
          {meta.map((item, index) => (
            <Fragment key={item}>
              {index > 0 && (
                <span aria-hidden="true" className="text-guide">
                  |
                </span>
              )}
              <span>{item}</span>
            </Fragment>
          ))}
        </p>
        <p className="text-[15px] leading-normal break-keep lg:text-base">{description}</p>
      </div>
      {actions && <div className="col-span-2 flex flex-wrap gap-2 lg:col-span-1 lg:self-start">{actions}</div>}
    </header>
  );
}

/** 상세 화면 오른쪽 칸의 한 묶음. 좁은 화면에서는 본문 아래에 놓인다 */
export function DetailSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-[22px] lg:mb-[26px]">
      <h2 className="mb-2.5 text-[15px] font-bold text-heading lg:text-[13px]">{title}</h2>
      {children}
    </section>
  );
}

export function DetailFacts({ facts }: { facts: [label: string, value: string][] }) {
  return (
    <DetailSection title="정보">
      <dl className="space-y-2 text-sm lg:text-[13px]">
        {facts.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3">
            <dt className="shrink-0 text-text-dim">{label}</dt>
            <dd className="text-right">{value}</dd>
          </div>
        ))}
      </dl>
    </DetailSection>
  );
}

export const ChipList = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-wrap gap-[7px] max-lg:*:px-2.5 max-lg:*:py-1.5 max-lg:*:text-sm">{children}</div>
);
