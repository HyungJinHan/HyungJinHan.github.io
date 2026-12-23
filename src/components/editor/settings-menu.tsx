"use client";

import { RadioGroup } from "radix-ui";
import { useId } from "react";
import { Icon } from "@/components/icons";
import { Menu } from "@/components/ui/menu";
import { Sheet } from "@/components/ui/sheet";
import { useSetting } from "@/hooks/use-root-data";
import type { RootData } from "@/lib/preferences";
import { cn } from "@/lib/utils";

const THEMES: Record<RootData["themeChoice"], string> = { auto: "자동", light: "밝게", dark: "어둡게" };
const COLORS: Record<RootData["color"], string> = { one: "One", github: "GitHub", dracula: "Dracula", catppuccin: "Catppuccin" };
const SYSTEMS: Record<RootData["osChoice"], string> = { auto: "자동", mac: "맥", windows: "윈도우", linux: "리눅스" };

/** 왼쪽 메뉴 맨 아래의 톱니. 블로그와 글 관리가 함께 쓴다 */
export const SettingsMenu = ({ className }: { className: string }) => (
  <Menu
    label="설정"
    side="right"
    className={cn(className, "data-[state=open]:text-text-strong")}
    icon={<Icon name="settings" size={22} />}
    width="w-[330px]"
  >
    <div className="divide-y px-2.5">
      <ThemeChoices />
      <Choice name="osChoice" initial="auto" label="화면 모양" options={SYSTEMS} />
    </div>
  </Menu>
);

type ThemeSheetProps = { open: boolean; onOpenChange: (open: boolean) => void };

/** 휴대폰 아래 메뉴의 «테마». 창 버튼이 없어 화면 모양은 고르지 않는다 */
export const ThemeSheet = ({ open, onOpenChange }: ThemeSheetProps) => (
  <Sheet side="bottom" title="테마" open={open} onOpenChange={onOpenChange}>
    <div className="divide-y overflow-y-auto px-4 pt-2 pb-3">
      <ThemeChoices />
    </div>
  </Sheet>
);

const ThemeChoices = () => (
  <>
    <Choice name="themeChoice" initial="auto" label="밝기" options={THEMES} />
    <Choice name="color" initial="one" label="색 테마" options={COLORS} />
  </>
);

type ChoiceName = "themeChoice" | "color" | "osChoice";
type ChoiceProps<K extends ChoiceName> = {
  name: K;
  initial: RootData[K];
  label: string;
  options: Record<RootData[K], string>;
};

function Choice<K extends ChoiceName>({ name, initial, label, options }: ChoiceProps<K>) {
  const labelId = useId();
  const [value, setValue] = useSetting(name, initial);
  return (
    <div className="py-2.5">
      <div id={labelId} className="mb-[7px] text-[13px] text-text-dim lg:text-xs">
        {label}
      </div>
      <RadioGroup.Root
        aria-labelledby={labelId}
        orientation="horizontal"
        value={value}
        onValueChange={(next) => setValue(next as RootData[K])}
        className="flex rounded-md border border-field-line bg-field p-0.5"
      >
        {Object.entries<string>(options).map(([option, text]) => (
          <RadioGroup.Item
            key={option}
            value={option}
            className="h-10 flex-auto rounded text-sm text-text-dim transition-colors hover:text-text-strong data-[state=checked]:bg-selected data-[state=checked]:text-text-strong lg:h-[26px] lg:text-[13px]"
          >
            {text}
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
    </div>
  );
}
