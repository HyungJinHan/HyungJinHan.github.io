"use client";

import { Dialog } from "radix-ui";
import { Icon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useSwim } from "./use-swim";

/** 휴대폰의 게임 창. 화면을 눌러 떠오른다 */
export default function SwimGame() {
  const { score, best, phase, isRecord, canvas, rise, restart } = useSwim();
  const isOver = phase === "over";
  return (
    <div className="px-4 pb-5">
      <div className="flex h-13 items-center justify-between">
        <span aria-hidden="true" className="font-bold text-text-strong">
          헤엄치는 거북이
        </span>
        <Dialog.Close aria-label="닫기" className="-mr-3.5 flex size-12 items-center justify-center text-text-dim">
          <Icon name="close" size={20} />
        </Dialog.Close>
      </div>
      <div className="mb-2.5 flex items-baseline gap-3.5 text-[15px]">
        <span className="text-[22px] font-bold text-text-strong tabular-nums">{score}개</span>
        {best !== null && <span className="text-text-dim">최고 {best}개</span>}
        <span role="status" className={cn("ml-auto", isRecord ? "text-syntax-string" : "text-hash")}>
          {isOver && (isRecord ? "새 기록입니다!" : score === 0 && "첫 괄호에서 멈췄습니다.")}
        </span>
      </div>
      <canvas
        ref={canvas}
        role="img"
        aria-label="괄호 사이를 헤엄치는 거북이"
        onPointerDown={rise}
        className="block h-[min(340px,calc(100dvh-190px))] w-full touch-none rounded-lg bg-editor font-mono select-none"
      />
      <div className="mt-3 flex h-12 flex-col justify-center text-center text-[15px] text-text-dim">
        {isOver ? <Button onClick={restart}>다시 하기</Button> : "화면을 누르면 떠오릅니다. 괄호 사이를 지나가세요."}
      </div>
    </div>
  );
}
