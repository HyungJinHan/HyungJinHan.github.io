"use client";

import type { KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { KeyInput } from "./key-input";
import { useSwim } from "./use-swim";

export function SwimView({ onQuit }: { onQuit: () => void }) {
  const { t } = useTranslation();
  const { score, best, phase, isRecord, canvas, rise, restart } = useSwim();

  const onKeyDown = (event: KeyboardEvent) => {
    const isQuit = event.key === "Escape" || (event.ctrlKey && event.key === "c");
    const isRise = event.code === "Space" || event.key === "ArrowUp";
    const isRetry = event.key === "Enter" && phase === "over";
    if (!isQuit && !isRise && !isRetry) return;
    event.preventDefault();
    if (isQuit) onQuit();
    else if (isRetry) restart();
    else if (!event.repeat) rise();
  };

  return (
    <div className="relative">
      <div className="flex items-baseline gap-4">
        <span className="font-bold text-text-strong">{t("헤엄치는 거북이")}</span>
        <span className="tabular-nums">{t("{{count}}개", { count: score })}</span>
        {best !== null && <span className="text-text-dim">{t("최고 {{count}}개", { count: best })}</span>}
        <span role="status" className={cn(phase === "over" && (isRecord ? "text-syntax-string" : "text-hash"))}>
          {phase === "ready" && t("Space를 누르거나 화면을 클릭하면 떠오릅니다. 괄호 사이를 지나가세요.")}
          {phase === "over" && describe(score, isRecord)}
        </span>
        <span className="ml-auto shrink-0 text-xs text-text-dim">
          {phase === "over" ? t("Enter 다시 하기 · Esc 나가기") : t("Space 떠오르기 · Esc 그만하기")}
        </span>
      </div>
      <canvas
        ref={canvas}
        role="img"
        aria-label={t("괄호 사이를 헤엄치는 거북이")}
        onPointerDown={rise}
        className="mt-1.5 block h-[calc(var(--terminal-space)-110px)] min-h-[230px] w-full cursor-pointer touch-none rounded bg-editor select-none"
      />
      <KeyInput label={t("떠오르기")} onKeyDown={onKeyDown} />
    </div>
  );
}

function describe(score: number, isRecord: boolean) {
  if (score === 0) return t("첫 괄호에서 멈췄습니다. 짧게 여러 번 눌러 보세요.");
  const passed = t("괄호 {{count}}개를 지났습니다.", { count: score });
  return isRecord ? `${t("새 기록입니다!")} ${passed}` : passed;
}
