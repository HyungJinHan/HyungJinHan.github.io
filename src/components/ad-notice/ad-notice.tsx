"use client";

import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { CORNER } from "@/components/state/toast";
import { PixelArt } from "@/components/terminal/pixel-art";
import { Button } from "@/components/ui/button";
import { useAdNotice } from "@/hooks/use-ad-notice";
import { useIsDesktop } from "@/hooks/use-media";
import { TURTLE } from "@/lib/terminal/sprites";
import { cn } from "@/lib/utils";
import { RaceScene } from "./race-scene";

/** 새 글이나 연결을 알리는 것이 같은 자리에 나오면 그동안 비킨다 */
const FRAME = cn(CORNER, "[[data-toast]~&]:hidden");

/** 광고를 막아 둔 방문자에게 하는 부탁. 글은 가리지 않고 구석에 작은 편집기 창으로 띄운다 */
export function AdNotice({ client }: { client: string }) {
  const { t } = useTranslation();
  const { step, showHow, rest, close } = useAdNotice(client);
  if (!step) return null;

  if (step === "later") {
    return (
      <div role="status" className={cn(FRAME, "flex items-center gap-3 px-3.5 py-3 text-[15px] leading-relaxed text-text-strong sm:w-[400px] lg:text-[13px]")}>
        <PixelArt sprite={TURTLE.tired} className="shrink-0" />
        <p>
          {t("괜찮습니다. 거북이는 좀 쉬고 있겠습니다.")}
          <br />
          <span className="text-text-dim">{t("일주일 뒤에 천천히 다시 오겠습니다.")}</span>
        </p>
      </div>
    );
  }

  const isRunning = step === "thanks";
  const onClose = isRunning ? close : rest;
  return (
    <div
      role={isRunning ? "status" : "region"}
      aria-label={isRunning ? undefined : t("광고 차단 안내")}
      className={cn(
        FRAME,
        "max-h-[calc(100dvh-var(--spacing-nav)-24px)] overflow-y-auto sm:w-[460px] lg:max-h-[calc(100dvh-var(--spacing-dock)-28px)]",
        isRunning ? "border-syntax-string" : "border-syntax-number",
      )}
    >
      <div className="flex h-11 justify-between border-b lg:h-[34px]">
        <span className={cn("flex items-center gap-2 border-t-2 border-r border-r-line bg-editor px-3.5 text-[13px]", isRunning ? "border-t-syntax-string text-text-strong" : "border-t-syntax-number text-hash")}>
          <span aria-hidden="true" className="font-mono text-[11px] font-bold text-link">
            TS
          </span>
          race.ts
          {!isRunning && <span aria-hidden="true">1</span>}
        </span>
        <button type="button" aria-label={t("닫기")} title={t("닫기")} onClick={onClose} className="flex w-11 items-center justify-center text-text-dim hover:bg-hover hover:text-text-strong lg:w-[34px]">
          <Icon name="close" size={16} />
        </button>
      </div>
      <RaceScene isRunning={isRunning} />
      <div className="p-4 text-[15px] leading-[1.65] lg:text-sm">
        {step === "ask" && (
          <>
            <Title>{t("거북이가 토끼를 쫓아갈 힘이 없습니다")}</Title>
            <p className="mt-1.5">{t("광고가 막혀서 체력이 0이 됐습니다. 이 블로그만 광고를 허용해 주시면 다시 달릴 수 있습니다.")}</p>
            <p className="mt-1.5 text-sm text-text-dim lg:text-[13px]">{t("허용하지 않아도 글은 끝까지 읽을 수 있습니다.")}</p>
          </>
        )}
        {step === "how" && (
          <>
            <Title>{t("거북이를 다시 달리게 하는 방법")}</Title>
            <HowTo />
          </>
        )}
        {isRunning && (
          <>
            <Title>{t("거북이가 다시 달립니다")}</Title>
            <p className="mt-1.5">{t("광고를 허용해 주셔서 고맙습니다. 이번에는 토끼를 따라잡을지도 모릅니다.")}</p>
          </>
        )}
        <div className="mt-3.5 flex justify-end gap-2 whitespace-nowrap max-lg:*:flex-auto max-lg:*:px-2.5">
          {!isRunning && (
            <Button variant="outline" onClick={rest}>
              {step === "how" ? t("나중에") : t("다음에 할게요")}
            </Button>
          )}
          {step === "ask" && <Button onClick={showHow}>{t("체력 채워 주기")}</Button>}
          {step === "how" && (
            <Button onClick={() => location.reload()}>
              <Icon name="refresh" size={15} />
              {t("허용하고 새로고침")}
            </Button>
          )}
          {isRunning && <Button onClick={close}>{t("힘내, 거북이!")}</Button>}
        </div>
      </div>
    </div>
  );
}

const Title = ({ children }: { children: ReactNode }) => <h2 className="text-lg leading-snug font-bold text-text-strong lg:text-[17px]">{children}</h2>;

/** 휴대폰에는 주소창 옆에 차단 앱의 아이콘이 없다 */
function HowTo() {
  const { t } = useTranslation();
  const steps = useIsDesktop()
    ? [t("주소창 옆에 있는 차단 앱의 아이콘을 누릅니다."), t("이 사이트에서만 끄는 항목을 고릅니다."), t("아래 버튼으로 화면을 새로 엽니다.")]
    : [t("쓰고 있는 차단 앱이나 브라우저의 설정을 엽니다."), t("«허용 목록» 또는 «예외 사이트»에 이 블로그를 더합니다."), t("돌아와서 아래 버튼을 누릅니다.")];
  return (
    <ol className="mt-2.5 space-y-2">
      {steps.map((text, index) => (
        <li key={text} className="flex gap-2.5">
          <span aria-hidden="true" className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-selected text-xs leading-none font-bold text-text-strong tabular-nums">
            {index + 1}
          </span>
          {text}
        </li>
      ))}
    </ol>
  );
}
