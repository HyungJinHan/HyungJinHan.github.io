import { RadioGroup } from "radix-ui";
import { useRootData, useSetting } from "@/hooks/use-root-data";
import type { RootData } from "@/lib/preferences";
import { cn } from "@/lib/utils";

const COLORS: Record<RootData["color"], string> = {
  one: "One",
  github: "GitHub",
  dracula: "Dracula",
  catppuccin: "Catppuccin",
  solarized: "Solarized",
  "tokyo-night": "Tokyo Night",
  gruvbox: "Gruvbox",
  everforest: "Everforest",
};
const SWATCHES = ["bg-syntax-keyword", "bg-syntax-string", "bg-syntax-function"];

type ColorChoiceProps = {
  /** 화면 낭독기가 읽는 이름. 보이는 이름이 있으면 labelledBy 로 잇는다 */
  label?: string;
  labelledBy?: string;
  /** 휴대폰의 아래에서 올라오는 창. 손가락으로 누를 만큼 크고 글꼴은 터미널과 같다 */
  isSheet?: boolean;
};

/** 색 테마를 고르는 칸들. 칸마다 그 테마의 색을 입혀 고르기 전에 어떤 색인지 보인다 */
export function ColorChoice({ label, labelledBy, isSheet }: ColorChoiceProps) {
  const theme = useRootData("theme", "dark");
  const [value, setValue] = useSetting("color", "one");
  return (
    <RadioGroup.Root
      aria-label={label}
      aria-labelledby={labelledBy}
      value={value}
      onValueChange={(next) => setValue(next as RootData["color"])}
      className={cn("grid grid-cols-2", isSheet ? "gap-x-2 gap-y-[7px] px-4 pt-1.5" : "gap-1.5")}
    >
      {Object.entries(COLORS).map(([color, name]) => (
        // 이 두 속성이 있으면 그 테마의 색으로 칠해진다 (theme.css)
        <RadioGroup.Item
          key={color}
          value={color}
          data-color={color}
          data-theme={theme}
          className={cn(
            "flex min-w-0 items-center gap-1.5 rounded-md border border-field-line bg-editor px-[9px] text-left text-text hover:text-text-strong data-[state=checked]:border-transparent data-[state=checked]:font-semibold data-[state=checked]:text-text-strong data-[state=checked]:ring-2 data-[state=checked]:ring-accent",
            isSheet ? "h-[38px] font-mono text-sm max-[359px]:gap-1 max-[359px]:px-[7px] max-[359px]:text-[13px]" : "h-8 text-[13px]",
          )}
        >
          <span className="flex-1 whitespace-nowrap">{name}</span>
          <span aria-hidden="true" className="flex shrink-0 gap-[3px] max-[359px]:gap-0.5">
            {SWATCHES.map((swatch) => (
              <span key={swatch} className={cn("rounded-xs", isSheet ? "size-[9px] max-[359px]:size-[7px]" : "size-2", swatch)} />
            ))}
          </span>
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
