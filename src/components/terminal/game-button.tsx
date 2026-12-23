"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Sheet } from "@/components/ui/sheet";
import { LensButton } from "./lens-button";

const SwimGame = dynamic(() => import("./swim-game"), { ssr: false });

/** 터미널이 없는 휴대폰에서 첫 화면의 코드 위에 붙는 «게임» */
export function GameButton() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <LensButton label="거북이 게임 열기" onClick={() => setIsOpen(true)} className="py-3">
        게임
      </LensButton>
      <Sheet side="bottom" coversNav title="헤엄치는 거북이" open={isOpen} onOpenChange={setIsOpen}>
        <SwimGame />
      </Sheet>
    </>
  );
}
