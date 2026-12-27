"use client";

import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useShell } from "@/components/editor/shell-context";
import { Icon } from "@/components/icons";
import { CommandLine } from "@/components/terminal/command-line";
import { BottomPanel } from "@/components/ui/bottom-panel";
import { useIsDesktop } from "@/hooks/use-media";
import { cn } from "@/lib/utils";

/** 오른쪽 칸이 있어 본문을 가리지 않는 너비 */
const ROOMY = "(width >= 80rem)";

type MemoWindowProps = { onClear: () => void; children: ReactNode };

/** 글에 적은 메모를 모아 보이는 창. PC 는 오른쪽 아래에, 휴대폰은 아래 메뉴 위에 둔다 */
export function MemoWindow({ onClear, children }: MemoWindowProps) {
  const { t } = useTranslation();
  const { panel, setPanel } = useShell();
  const isDesktop = useIsDesktop();
  const [isOpen, setIsOpen] = useState(() => matchMedia(ROOMY).matches);

  const rows = (
    <>
      {children}
      <div className="mt-1 flex items-center justify-between text-[13px] text-text-dim lg:mt-2.5 lg:text-xs">
        {t("이 브라우저에만 저장됩니다")}
        <button type="button" onClick={onClear} className="-mr-2 flex h-11 items-center px-2 text-link lg:-my-1.5 lg:h-7">
          {t("모두 지우기")}
        </button>
      </div>
    </>
  );

  if (isDesktop)
    return (
      <section
        aria-label={t("메모")}
        className="fixed right-4 bottom-[calc(var(--spacing-dock)+16px)] z-20 w-[290px] rounded-md border border-field-line bg-shell shadow-[0_8px_28px_rgb(0_0_0/.35)]"
      >
        <button
          type="button"
          aria-expanded={isOpen}
          title={isOpen ? t("접기") : t("펴기")}
          onClick={() => setIsOpen(!isOpen)}
          className="flex h-[34px] w-full items-center justify-between px-3 text-[13px] text-text-strong"
        >
          <span className="border-b-2 border-accent leading-8">{t("메모")}</span>
          <Icon name="chevron" size={15} className={cn("text-text-dim transition-transform", isOpen ? "rotate-90" : "-rotate-90")} />
        </button>
        {isOpen && <div className="max-h-[calc(100dvh-var(--spacing-title)-var(--spacing-dock)-120px)] overflow-y-auto border-t px-3 pt-1 pb-2">{rows}</div>}
      </section>
    );
  return (
    <>
      {/* 글의 끝이 접힌 메모에 가리지 않게 한다 */}
      <div aria-hidden="true" className="h-11" />
      <button
        type="button"
        aria-expanded={panel === "memo"}
        onClick={() => setPanel("memo")}
        className="fixed inset-x-0 bottom-nav z-20 border-t border-field-line bg-shell px-safe shadow-[0_-6px_18px_rgb(0_0_0/0.18)]"
      >
        <span className="flex h-11 items-center justify-between px-4 text-sm text-text-strong">
          <span className="border-b-2 border-accent leading-[42px]">{t("메모")}</span>
          <Icon name="chevron" size={18} className="-rotate-90 text-text-dim" />
        </span>
      </button>
      <BottomPanel
        title={t("메모")}
        height={430}
        closeBelow={160}
        open={panel === "memo"}
        onOpenChange={(open) => setPanel(open ? "memo" : null)}
        tabs={[
          {
            label: t("메모"),
            content: (
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-2 pb-1">
                <CommandLine command="memo" />
                {rows}
              </div>
            ),
          },
        ]}
      />
    </>
  );
}
