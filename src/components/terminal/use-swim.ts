"use client";

import { useEffect, useRef, useState } from "react";
import { readRecord, saveRecord } from "@/lib/terminal/record";
import { newSwim, step, stroke, type Swim } from "@/lib/terminal/swim";
import { drawSwim, newBubbles } from "./swim-drawing";

/** 다른 탭에 다녀와도 한 번에 멀리 가지 않게 한다 */
const LONGEST_FRAME = 0.034;

type Result = { score: number; best: number | null; phase: "ready" | "swimming" | "over"; isRecord: boolean };
const start = (): Result => ({ score: 0, best: readRecord("swim"), phase: "ready", isRecord: false });

/** 헤엄치는 거북이를 canvas 에 그리고 점수를 센다. 터미널과 휴대폰의 게임 창이 함께 쓴다 */
export function useSwim() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const swim = useRef<Swim | null>(null);
  const [result, setResult] = useState(start);

  useEffect(() => {
    let frame = 0;
    let last: number | null = null;
    let drawnHeight = 0;
    const bubbles = newBubbles();
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const element = canvas.current;
      if (!element?.clientWidth) return;
      const size = { width: element.clientWidth, height: element.clientHeight };
      const seconds = Math.min(LONGEST_FRAME, (now - (last ?? now)) / 1000);
      last = now;
      // 시작하기 전에 창의 크기가 바뀌면 괄호를 그 크기에 맞춰 다시 놓는다
      if (swim.current?.strokeAt === null && drawnHeight !== size.height) swim.current = { ...newSwim(size), time: swim.current.time };
      drawnHeight = size.height;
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
    if (result.phase === "ready") setResult((shown) => ({ ...shown, phase: "swimming" }));
  };

  const restart = () => {
    swim.current = null;
    setResult(start());
  };

  return { ...result, canvas, rise, restart };
}

function finish(score: number): Result {
  const before = readRecord("swim") ?? 0;
  const isRecord = score > before;
  if (isRecord) saveRecord("swim", score);
  return { score, best: Math.max(score, before) || null, phase: "over", isRecord };
}
