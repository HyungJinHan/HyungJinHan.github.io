"use client";

import { RadioGroup } from "radix-ui";
import type { ReactNode } from "react";
import { BottomPanel, PromptLine } from "@/components/ui/bottom-panel";
import { useRootData, useSetting } from "@/hooks/use-root-data";
import type { RootData } from "@/lib/preferences";
import { COLORS, THEMES } from "./settings-menu";

const SWATCHES = ["bg-syntax-keyword", "bg-syntax-string", "bg-syntax-function", "bg-syntax-number", "bg-hash"];

type ThemeSheetProps = { open: boolean; onOpenChange: (open: boolean) => void };

/** 휴대폰 아래 메뉴의 «테마». 창 버튼이 없어 화면 모양은 고르지 않는다 */
export const ThemeSheet = (props: ThemeSheetProps) => (
  <BottomPanel
    {...props}
    title="테마"
    height={269}
    closeBelow={190}
    resize="fixed"
    tabs={[
      { label: "밝기", content: <BrightnessList /> },
      { label: "색 테마", content: <ColorList /> },
    ]}
  />
);

const BrightnessList = () => (
  <ChoiceList
    name="themeChoice"
    initial="auto"
    label="밝기"
    command="theme"
    options={THEMES}
    renderNote={(option) => option === "auto" && <span className="font-sans text-[13px] text-text-dim">기기 설정에 맞춤</span>}
  />
);

function ColorList() {
  const theme = useRootData("theme", "dark");
  return (
    <ChoiceList
      name="color"
      initial="one"
      label="색 테마"
      command="theme --color"
      options={COLORS}
      renderNote={(option) => (
        // 이 두 속성이 있으면 그 테마의 색으로 칠해진다 (theme.css)
        <span aria-hidden="true" data-color={option} data-theme={theme} className="flex gap-[5px] rounded border border-line bg-editor px-[7px] py-[5px]">
          {SWATCHES.map((color) => (
            <span key={color} className={`size-2.5 rounded-xs ${color}`} />
          ))}
        </span>
      )}
    />
  );
}

type ChoiceName = "themeChoice" | "color";
type ChoiceListProps<K extends ChoiceName> = {
  name: K;
  initial: RootData[K];
  label: string;
  command: string;
  options: Record<RootData[K], string>;
  renderNote: (option: RootData[K]) => ReactNode;
};

function ChoiceList<K extends ChoiceName>({ name, initial, label, command, options, renderNote }: ChoiceListProps<K>) {
  const [value, setValue] = useSetting(name, initial);
  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pt-2">
      <div className="px-4">
        <PromptLine command={command} />
      </div>
      <RadioGroup.Root aria-label={label} value={value} onValueChange={(next) => setValue(next as RootData[K])}>
        {(Object.entries(options) as [RootData[K], string][]).map(([option, text]) => (
          <RadioGroup.Item
            key={option}
            value={option}
            className="group flex h-11 w-full items-center px-4 font-mono text-[15px] text-text-dim data-[state=checked]:bg-selected data-[state=checked]:text-text-strong"
          >
            <span aria-hidden="true" className="w-[22px] text-left text-accent group-data-[state=unchecked]:invisible">
              &gt;
            </span>
            <span className="flex-1 text-left">{text}</span>
            {renderNote(option)}
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
    </div>
  );
}
