"use client";

import { Icon } from "@/components/icons";
import { useRootData } from "@/hooks/use-root-data";

type ThemeButtonProps = { className: string; size: number; label?: string };

export function ThemeButton({ className, size, label }: ThemeButtonProps) {
  const [theme, setTheme] = useRootData("theme", "dark");
  return (
    <button
      type="button"
      aria-label="테마 전환"
      title="테마 전환"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className={className}
    >
      <Icon name="theme" size={size} />
      {label}
    </button>
  );
}
