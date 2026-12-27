import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** 링크에도 버튼에도 붙인다 */
export const buttonStyle = (variant: "primary" | "outline" = "primary") =>
  cn(
    "flex h-[46px] items-center justify-center gap-2 rounded px-[18px] text-base font-medium transition disabled:cursor-default disabled:opacity-45 lg:h-[34px] lg:px-4 lg:text-sm",
    variant === "primary"
      ? "bg-primary text-white not-disabled:hover:brightness-110 not-disabled:active:brightness-95"
      : "border border-field-line hover:bg-hover active:bg-selected",
  );

/** 화면 안의 작은 버튼 */
export const smallButtonStyle = (variant: "primary" | "outline" = "outline") => cn(buttonStyle(variant), "h-11 px-3.5 text-[15px] lg:h-8 lg:px-3 lg:text-[13px]");

/** 배경 없이 아이콘이나 글자만 있는 도구 버튼 */
export const toolStyle =
  "flex h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded px-1.5 text-[15px] transition-colors hover:bg-hover active:bg-selected lg:h-[30px] lg:min-w-8 lg:text-sm";
export const labeledToolStyle = cn(toolStyle, "px-2 text-sm lg:text-[13px]");

type ButtonProps = { variant?: "primary" | "outline"; onClick: () => void; disabled?: boolean; children: ReactNode };

export const Button = ({ variant, ...props }: ButtonProps) => (
  <button type="button" className={buttonStyle(variant)} {...props} />
);
