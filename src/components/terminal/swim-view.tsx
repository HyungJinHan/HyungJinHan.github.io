"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { readRecord, saveRecord } from "@/lib/terminal/record";
import { newSwim, step, stroke, type Swim } from "@/lib/terminal/swim";
import { cn } from "@/lib/utils";
import { KeyInput } from "./key-input";
import { drawSwim, newBubbles } from "./swim-drawing";

/** 다른 탭에 다녀와도 한 번에 멀리 가지 않게 한다 */
const LONGEST_FRAME = 0.034;

type Result = { score: number; best: number | null; phase: "ready" | "swimming" | "over"; isRecord: boolean };
const start = (): Result => ({ score: 0, best: readRecord("swim"), phase: "ready", isRecord: false });

export function SwimView({ onQuit }: { onQuit: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const swim = useRef<Swim | null>(null);
  const [result, setResult] = useState(start);
  const { score, best, phase, isRecord } = result;

  useEffect(() => {
    let frame = 0;
    let last: number | null = null;
    const bubbles = newBubbles();
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const element = canvas.current;
      if (!element?.clientWidth) return;
      const size = { width: element.clientWidth, height: element.clientHeight };
      const seconds = Math.min(LONGEST_FRAME, (now - (last ?? now)) / 1000);
      last = now;
      const before = (swim.current ??= newSwim(size));
      const after = (swim.current = step(before, seconds, size));
      drawSwim(element, size, after, bubbles, seconds);
      if (after.score !== before.score) setResult((shown) => ({ ...shown, score: after.score }));
      if (after.isOver && !before.isOver) setResult(finish(after.score));
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);

  const rise = () => {
    if (!swim.current || swim.current.isOver) return;
    swim.current = stroke(swim.current);
    if (phase === "ready") setResult((shown) => ({ ...shown, phase: "swimming" }));
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const isQuit = event.key === "Escape" || (event.ctrlKey && event.key === "c");
    const isRise = event.code === "Space" || event.key === "ArrowUp";
    const isRetry = event.key === "Enter" && phase === "over";
    if (!isQuit && !isRise && !isRetry) return;
    event.preventDefault();
    if (isQuit) onQuit();
    else if (isRetry) {
      swim.current = null;
      setResult(start());
    } else if (!event.repeat) rise();
  };

  return (
    <div className="relative">
      <div className="flex items-baseline gap-4">
        <span className="font-bold text-text-strong">헤엄치는 거북이</span>
        <span className="tabular-nums">{score}개</span>
        {best !== null && <span className="text-text-dim">최고 {best}개</span>}
        <span role="status" className={cn(phase === "over" && (isRecord ? "text-syntax-string" : "text-hash"))}>
          {phase === "ready" && "Space를 누르거나 화면을 클릭하면 떠오릅니다. 괄호 사이를 지나가세요."}
          {phase === "over" && describe(score, isRecord)}
        </span>
        <span className="ml-auto shrink-0 text-xs text-text-dim">
          {phase === "over" ? "Enter 다시 하기 · Esc 나가기" : "Space 떠오르기 · Esc 그만하기"}
        </span>
      </div>
      <canvas
        ref={canvas}
        role="img"
        aria-label="괄호 사이를 헤엄치는 거북이"
        onPointerDown={rise}
        className="mt-1.5 block h-[calc(var(--terminal-space)-110px)] min-h-[230px] w-full cursor-pointer touch-none rounded bg-editor select-none"
      />
      <KeyInput label="떠오르기" onKeyDown={onKeyDown} />
    </div>
  );
}

function finish(score: number): Result {
  const before = readRecord("swim") ?? 0;
  const isRecord = score > before;
  if (isRecord) saveRecord("swim", score);
  return { score, best: Math.max(score, before) || null, phase: "over", isRecord };
}

function describe(score: number, isRecord: boolean) {
  if (score === 0) return "🐢 첫 괄호에서 멈췄습니다. 짧게 여러 번 눌러 보세요.";
  return `${isRecord ? "새 기록입니다! " : ""}🐢 괄호 ${score}개를 지났습니다.`;
}
