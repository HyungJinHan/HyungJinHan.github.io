"use client";

import type { ComponentProps } from "react";
import { Icon } from "@/components/icons";
import { Tip } from "@/components/ui/tip";
import { useRootData } from "@/hooks/use-root-data";
import { BROWSER_COLOR } from "@/lib/preferences";

type ThemeButtonProps = ComponentProps<"button"> & { size: number; label?: string };

export function ThemeButton({ size, label, ...props }: ThemeButtonProps) {
  const [theme, setTheme] = useRootData("theme", "dark");
  const change = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.querySelector<HTMLMetaElement>("meta[name=theme-color]")!.content = BROWSER_COLOR[next];
  };
  return (
    <button
      {...props}
      type="button"
      aria-label="테마 전환"
      onClick={change}
    >
      <Icon name="theme" size={size} />
      {label}
    </button>
  );
}

/** 왼쪽 메뉴의 아이콘 버튼. 누르면 어떻게 바뀌는지 말풍선으로 보인다 */
export function SideThemeButton({ className }: { className: string }) {
  const [theme] = useRootData("theme", "dark");
  return (
    <Tip label={theme === "dark" ? "밝은 테마로 바꾸기" : "어두운 테마로 바꾸기"}>
      <ThemeButton className={className} size={22} />
    </Tip>
  );
}
