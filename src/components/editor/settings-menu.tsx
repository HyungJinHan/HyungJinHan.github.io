"use client";

import { RadioGroup } from "radix-ui";
import { useId } from "react";
import { Icon } from "@/components/icons";
import { Menu } from "@/components/ui/menu";
import { useSetting } from "@/hooks/use-root-data";
import type { RootData } from "@/lib/preferences";
import { cn } from "@/lib/utils";

const THEMES: Record<RootData["themeChoice"], string> = { auto: "자동", light: "밝게", dark: "어둡게" };
const SYSTEMS: Record<RootData["osChoice"], string> = { auto: "자동", mac: "맥", windows: "윈도우", linux: "리눅스" };

/** 왼쪽 메뉴 맨 아래의 톱니. 블로그와 글 관리가 함께 쓴다 */
export const SettingsMenu = ({ className }: { className: string }) => (
  <Menu
    label="설정"
    side="right"
    className={cn(className, "data-[state=open]:text-text-strong")}
    icon={<Icon name="settings" size={22} />}
    width="w-[300px]"
  >
    <div className="divide-y px-2.5">
      <Choice name="themeChoice" label="밝기" options={THEMES} />
      <Choice name="osChoice" label="화면 모양" options={SYSTEMS} />
    </div>
  </Menu>
);

type ChoiceProps<K extends "themeChoice" | "osChoice"> = {
  name: K;
  label: string;
  options: Record<RootData[K], string>;
};

function Choice<K extends "themeChoice" | "osChoice">({ name, label, options }: ChoiceProps<K>) {
  const labelId = useId();
  const [value, setValue] = useSetting(name, "auto");
  return (
    <div className="py-2.5">
      <div id={labelId} className="mb-[7px] text-xs text-text-dim">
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
            className="h-[26px] flex-auto rounded text-[13px] text-text-dim transition-colors hover:text-text-strong data-[state=checked]:bg-selected data-[state=checked]:text-text-strong"
          >
            {text}
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
    </div>
  );
}
