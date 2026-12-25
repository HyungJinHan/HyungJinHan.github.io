"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { useShell } from "@/components/editor/shell-context";
import { Icon } from "@/components/icons";
import { BottomPanel, PromptLine } from "@/components/ui/bottom-panel";
import { admin } from "@/config/admin";
import { site } from "@/config/site";
import { isTemplateSite } from "@/config/template";
import { useIsDesktop } from "@/hooks/use-media";
import { accountOf, loadMemo, MEMO_FIELDS, readAddress, saveMemo, type Memo, type MemoField } from "@/lib/connect-memo";
import { cn } from "@/lib/utils";
import { MemoRow } from "./memo-row";
import { MemoSlot } from "./memo-slot";

type Slot = { field: MemoField; step?: string; element: HTMLElement };

/** 내 블로그에서 읽을 때는 주소와 계정을 이미 안다. 설명 사이트에서는 안내 버튼이 보낸 것을 쓴다 */
const known = (): Memo => (isTemplateSite ? {} : { blog: site.url, account: admin.repo.split("/")[0] });
/** 오른쪽 칸이 있어 본문을 가리지 않는 너비 */
const ROOMY = "(width >= 80rem)";

const SLOT = "article [data-memo]";
const findSlots = (): Slot[] =>
  [...document.querySelectorAll<HTMLElement>(SLOT)].flatMap((element) => {
    const field = MEMO_FIELDS.find((name) => name === element.dataset.memo);
    return field ? [{ field, step: element.dataset.step, element }] : [];
  });

const noChanges = () => () => {};
const firstSlot = () => document.querySelector(SLOT);

/** 다른 글에서 옮겨 오면 처음 그릴 때는 아직 앞의 글이 놓여 있다. 이 글이 놓인 뒤에 첫 칸이 달라졌는지 보고 다시 찾는다 */
function useSlots() {
  const first = useSyncExternalStore(noChanges, firstSlot);
  return useMemo(() => (first ? findSlots() : []), [first]);
}

/** 코드 상자의 예시를 내 값으로 바꾼다. 무엇이 예시인지는 글의 칸에 적혀 있다 */
function useFilledCode(slots: Slot[], memo: Memo, account?: string) {
  useEffect(() => {
    const examples = slots.flatMap(({ field, element: { dataset } }) => [
      { example: dataset.example, value: memo[field] },
      { example: dataset.account, value: account },
    ]);
    const changed: { node: Text; original: string }[] = [];
    for (const code of document.querySelectorAll("article figure code")) {
      const walker = document.createTreeWalker(code, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode as Text;
        const filled = examples.reduce((text, { example, value }) => (example && value ? text.replaceAll(example, value) : text), node.data);
        if (filled === node.data) continue;
        changed.push({ node, original: node.data });
        node.data = filled;
      }
    }
    return () => changed.forEach(({ node, original }) => (node.data = original));
  }, [slots, memo, account]);
}

/** 설명 글을 따라 하며 복사한 값을 모아 두는 메모. 글에는 붙여 넣는 칸을, 화면 구석에는 다시 복사하는 창을 둔다 */
export default function ConnectMemo() {
  const { t } = useTranslation();
  const { panel, setPanel } = useShell();
  const isDesktop = useIsDesktop();
  const slots = useSlots();
  const [written, setWritten] = useState<Memo>(() => ({ ...loadMemo(), ...readAddress(location.search) }));
  const [isOpen, setIsOpen] = useState(() => matchMedia(ROOMY).matches);
  /** 모두 지우면 칸에 쓰던 것까지 비운다 */
  const [round, setRound] = useState(0);
  const memo = useMemo<Memo>(() => ({ ...known(), ...Object.fromEntries(Object.entries(written).filter(([, value]) => value)) }), [written]);
  const account = accountOf(memo);
  useEffect(() => saveMemo(written), [written]);
  useFilledCode(slots, memo, account);

  const rows = (
    <>
      {MEMO_FIELDS.map((field) => (
        <MemoRow key={field} field={field} value={memo[field]} step={slots.find((slot) => slot.field === field)?.step} />
      ))}
      <div className="mt-1 flex items-center justify-between text-[13px] text-text-dim lg:mt-2.5 lg:text-xs">
        {t("이 브라우저에만 저장됩니다")}
        <button
          type="button"
          onClick={() => {
            setWritten({});
            setRound(round + 1);
          }}
          className="-mr-2 flex h-11 items-center px-2 text-link lg:-my-1.5 lg:h-7"
        >
          {t("모두 지우기")}
        </button>
      </div>
    </>
  );

  return (
    <>
      {slots.map(({ field, element }) =>
        createPortal(<MemoSlot key={round} field={field} value={memo[field] ?? ""} account={account} onValue={(value) => setWritten((before) => ({ ...before, [field]: value }))} />, element, field),
      )}
      {isDesktop ? (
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
      ) : (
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
                    <PromptLine command="memo" />
                    {rows}
                  </div>
                ),
              },
            ]}
          />
        </>
      )}
    </>
  );
}
