import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type LensButtonProps = { label?: string; onClick: () => void; className?: string; children: ReactNode };

/** 코드 위에 붙는 ▷ 버튼 */
export const LensButton = ({ label, onClick, className, children }: LensButtonProps) => (
  <button type="button" aria-label={label} onClick={onClick} className={cn("flex items-center gap-[5px] transition-colors hover:text-link", className)}>
    <svg aria-hidden="true" width="10" height="10" viewBox="0 0 10 10" className="fill-none stroke-syntax-string stroke-[1.4]" strokeLinejoin="round">
      <path d="M2 1.2l6.5 3.8L2 8.8z" />
    </svg>
    {children}
  </button>
);
