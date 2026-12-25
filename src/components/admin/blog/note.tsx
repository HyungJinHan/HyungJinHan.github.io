import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** 칸 아래의 설명. 잘못 적었으면 같은 자리에 까닭을 보인다 */
export const Note = ({ id, problem, children }: { id: string; problem?: string; children?: ReactNode }) =>
  (problem || children) && (
    <p id={id} role={problem ? "alert" : undefined} className={cn("mt-1.5 text-sm leading-relaxed lg:text-[13px]", problem ? "text-hash" : "text-text-dim")}>
      {problem || children}
    </p>
  );
