"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useShell } from "@/components/editor/shell-context";
import { BottomPanel } from "@/components/ui/bottom-panel";
import { LensButton } from "./lens-button";

const SwimGame = dynamic(() => import("./swim-game"), { ssr: false });

/** 터미널이 없는 휴대폰에서 첫 화면의 코드 위에 붙는 «게임» */
export function GameButton() {
  const { t } = useTranslation();
  const { panel, setPanel } = useShell();
  const [isSwimming, setIsSwimming] = useState(false);
  return (
    <>
      <LensButton label={t("거북이 게임 열기")} onClick={() => setPanel("game")} className="py-3">
        {t("게임")}
      </LensButton>
      <BottomPanel
        title={t("헤엄치는 거북이")}
        height={470}
        closeBelow={250}
        resize={isSwimming ? "locked" : "free"}
        open={panel === "game"}
        onOpenChange={(open) => setPanel(open ? "game" : null)}
        tabs={[{ label: t("게임"), content: <SwimGame onSwimmingChange={setIsSwimming} /> }]}
      />
    </>
  );
}
