import type { ReactNode } from "react";
import { T } from "@/components/ui/t";
import { cn } from "@/lib/utils";

type DetailHeaderProps = {
  /** 없으면 그림 자리도 없다 */
  icon?: ReactNode;
  name: ReactNode;
  meta: ReactNode[];
  description: ReactNode;
  actions?: ReactNode;
  /** 칸이 좁으면 글을 그림 옆에 두지 않고 아래로 내린다 */
  stacks?: boolean;
};

const STACK = {
  columns: "max-lg:@min-[300px]:grid-cols-[auto_1fr] lg:@min-[400px]:grid-cols-[auto_1fr]",
  actions: "max-lg:@min-[300px]:col-span-2 lg:@min-[400px]:col-span-2",
};

/** 확장 프로그램 상세 화면의 머리: 큰 그림, 이름, 간단한 정보, 버튼. 놓인 칸이 좁으면 PC 에서도 작게 그린다 */
export function DetailHeader({ icon, name, meta, description, actions, stacks }: DetailHeaderProps) {
  return (
    <header className={cn("grid items-start gap-x-4 gap-y-4 pb-4 lg:@min-[480px]:items-center lg:@min-[480px]:gap-x-[26px] lg:@min-[480px]:gap-y-3.5 lg:@min-[480px]:pb-[22px]", icon && (stacks ? STACK.columns : "grid-cols-[auto_1fr]"))}>
      {icon && (
        <div
          className={cn(
            "flex size-18 items-center justify-center overflow-hidden rounded-lg bg-selected lg:@min-[480px]:size-32",
            actions && "lg:@min-[480px]:row-span-2",
          )}
        >
          {icon}
        </div>
      )}
      <div className={cn("min-w-0", actions && "lg:@min-[480px]:self-end")}>
        <h1 className="text-[23px] leading-[1.3] font-bold text-heading lg:@min-[480px]:text-[28px]">{name}</h1>
        {/* 항목마다 앞에 막대를 두고 21px 을 가린다. 줄이 바뀌어도 막대가 줄 끝이나 앞에 남지 않는다 */}
        <div className="my-1.5 overflow-hidden text-sm text-text-dim">
          <p className="-ml-[21px] flex flex-wrap gap-y-1">
            {meta.map((item, index) => (
              <span key={index} className="flex items-center before:mx-2.5 before:h-3 before:w-px before:bg-guide">
                {item}
              </span>
            ))}
          </p>
        </div>
        <p className="text-[15px] leading-normal break-keep lg:@min-[480px]:text-base">{description}</p>
      </div>
      {actions && <div className={cn("flex flex-wrap gap-2 lg:@min-[480px]:self-start", icon && [stacks ? STACK.actions : "col-span-2", "lg:@min-[480px]:col-span-1"])}>{actions}</div>}
    </header>
  );
}

/** 상세 화면 오른쪽 칸의 한 묶음. 좁은 화면에서는 본문 아래에 놓인다 */
export function DetailSection({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <section className="mb-[22px] lg:mb-[26px]">
      {title && <h2 className="mb-2.5 text-[15px] font-bold text-heading lg:text-[13px]">{title}</h2>}
      {children}
    </section>
  );
}

export type Fact = [label: ReactNode, value: ReactNode];

export function DetailFacts({ facts }: { facts: Fact[] }) {
  return (
    <DetailSection title={<T k="정보" context="facts" />}>
      <dl className="space-y-2 text-sm lg:text-[13px]">
        {facts.map(([label, value], index) => (
          <div key={index} className="flex justify-between gap-3">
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
