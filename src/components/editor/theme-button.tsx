"use client";

import type { ComponentProps } from "react";
import { Icon } from "@/components/icons";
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
