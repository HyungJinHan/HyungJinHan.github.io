"use client";

import { Icon } from "@/components/icons";
import { useRootData } from "@/hooks/use-root-data";
import { BROWSER_COLOR } from "@/lib/preferences";

type ThemeButtonProps = { className: string; size: number; label?: string };

export function ThemeButton({ className, size, label }: ThemeButtonProps) {
  const [theme, setTheme] = useRootData("theme", "dark");
  const change = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.querySelector<HTMLMetaElement>("meta[name=theme-color]")!.content = BROWSER_COLOR[next];
  };
  return (
    <button
      type="button"
      aria-label="테마 전환"
      title="테마 전환"
      onClick={change}
      className={className}
    >
      <Icon name="theme" size={size} />
      {label}
    </button>
  );
}
