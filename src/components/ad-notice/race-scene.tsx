import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { PixelArt } from "@/components/terminal/pixel-art";
import { RABBIT, TURTLE, type Sprite } from "@/lib/terminal/sprites";
import { cn } from "@/lib/utils";

const PIXEL = 3;
const CELLS = 10;

/** 거북이가 토끼를 쫓는 코드와 그 장면. 광고가 막히면 체력이 0 이라 거북이가 멈춰 있다 */
export function RaceScene({ isRunning }: { isRunning: boolean }) {
  const { t } = useTranslation();
  return (
    <div aria-hidden="true" className="border-b bg-editor pt-3 pr-4 pb-3.5 pl-3">
      <div className="font-mono text-[13px] leading-6 whitespace-nowrap">
        <Line number={1}>
          <span className="text-syntax-keyword">await</span> turtle.
          <span className={cn("text-syntax-function", !isRunning && "squiggle pb-0.5")}>chase</span>(rabbit);
        </Line>
        <Line number={2}>
          <span className="text-text-dim">{isRunning ? t("// 속력 3 km/h, 최고 기록") : t("// 속력 0 km/h")}</span>
        </Line>
      </div>
      <Health value={isRunning ? 100 : 0} />
      <div className="relative h-14 border-b-3 border-field-line">
        {isRunning ? (
          <Pair first={TURTLE.still} second={TURTLE.stroke} className="left-[52%] animate-dash" />
        ) : (
          <PixelArt sprite={TURTLE.tired} pixel={PIXEL} className="absolute bottom-0 left-1.5 animate-pant" />
        )}
        <Pair first={RABBIT.still} second={RABBIT.run} className="right-1.5 animate-leap" />
      </div>
    </div>
  );
}

const Line = ({ number, children }: { number: number; children: ReactNode }) => (
  <div>
    <span className="inline-block w-[22px] text-line-number">{number}</span>
    {children}
  </div>
);

const Health = ({ value }: { value: number }) => (
  <div className="mt-2 flex items-center gap-2 font-mono text-xs font-bold text-text-dim">
    HP
    <span className="flex gap-0.5 border-2 border-field-line p-0.5">
      {Array.from({ length: CELLS }, (_, index) => (
        <i key={index} className={cn("size-[7px]", index * CELLS < value && "bg-syntax-string")} />
      ))}
    </span>
    <span className={value ? "text-syntax-string" : "text-hash"}>{value}</span>
  </div>
);

/** 두 그림을 번갈아 보여 달리는 것처럼 보인다 */
const Pair = ({ first, second, className }: { first: Sprite; second: Sprite; className: string }) => (
  <div className={cn("absolute bottom-0", className)}>
    <PixelArt sprite={first} pixel={PIXEL} className="walk-frame" />
    <PixelArt sprite={second} pixel={PIXEL} className="walk-frame absolute bottom-0 left-0" />
  </div>
);
