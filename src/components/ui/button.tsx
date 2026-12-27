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

type ButtonProps = { variant?: "primary" | "outline"; onClick: () => void; disabled?: boolean; children: ReactNode };

export const Button = ({ variant, ...props }: ButtonProps) => (
  <button type="button" className={buttonStyle(variant)} {...props} />
);
