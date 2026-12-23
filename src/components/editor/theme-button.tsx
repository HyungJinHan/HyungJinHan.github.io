"use client";

import { Icon } from "@/components/icons";
import { useRootData, useSetting } from "@/hooks/use-root-data";

/** 휴대폰 아래 메뉴의 테마 전환. PC 에서는 설정 메뉴에서 고른다 */
export function ThemeButton({ className }: { className: string }) {
  const theme = useRootData("theme", "dark");
  const [, setChoice] = useSetting("themeChoice", "auto");
  return (
    <button
      type="button"
      aria-label="테마 전환"
      onClick={() => setChoice(theme === "dark" ? "light" : "dark")}
      className={className}
    >
      <Icon name="theme" size={21} />
      테마
    </button>
  );
}
