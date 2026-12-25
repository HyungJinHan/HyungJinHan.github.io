"use client";

import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useSwim } from "./use-swim";

/** 휴대폰의 게임 창. 화면을 눌러 떠오른다 */
export default function SwimGame({ onSwimmingChange }: { onSwimmingChange: (isSwimming: boolean) => void }) {
  const { t } = useTranslation();
  const { score, best, phase, isRecord, canvas, rise, restart } = useSwim();
  const isOver = phase === "over";

  useEffect(() => {
    onSwimmingChange(phase === "swimming");
    return () => onSwimmingChange(false);
  }, [phase, onSwimmingChange]);

  return (
    <div className="flex min-h-0 flex-1 flex-col px-4 pt-2.5 pb-3 short:py-1">
      <div className="mb-2 flex items-baseline short:mb-1 gap-3.5 text-[15px]">
        <span className="text-[22px] font-bold text-text-strong tabular-nums">{t("{{count}}개", { count: score })}</span>
        {best !== null && <span className="text-text-dim">{t("최고 {{count}}개", { count: best })}</span>}
        <span role="status" className={cn("ml-auto", isRecord ? "text-syntax-string" : "text-hash")}>
          {isOver && (isRecord ? t("새 기록입니다!") : score === 0 && t("첫 괄호에서 멈췄습니다."))}
        </span>
      </div>
      <canvas
        ref={canvas}
        role="img"
        aria-label={t("괄호 사이를 헤엄치는 거북이")}
        onPointerDown={rise}
        className="block h-0 w-full flex-1 touch-none rounded-md bg-editor font-mono select-none"
      />
      <div className="mt-2.5 flex h-12 shrink-0 flex-col short:mt-1 short:h-10 justify-center text-center text-[15px] text-text-dim">
        {isOver ? <Button onClick={restart}>{t("다시 하기")}</Button> : t("화면을 누르면 떠오릅니다. 괄호 사이를 지나가세요.")}
      </div>
    </div>
  );
}
