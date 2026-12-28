"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { admin } from "@/config/admin";
import { site } from "@/config/site";
import { isTemplateSite } from "@/config/template";
import { accountOf, loadMemo, MEMO_FIELDS, readAddress, saveMemo, type Memo, type MemoField } from "@/lib/connect-memo";
import { LABEL } from "./labels";
import { MemoRow } from "./memo-row";
import { MemoSlot } from "./memo-slot";
import { MemoWindow } from "./memo-window";

type Slot = { field: MemoField; step?: string; element: HTMLElement };

/** 내 블로그에서 읽을 때는 주소와 계정을 이미 안다. 설명 사이트에서는 안내 버튼이 보낸 것을 쓴다 */
const known = (): Memo => (isTemplateSite ? {} : { blog: site.url, account: admin.repo.split("/")[0] });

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
  const slots = useSlots();
  const [written, setWritten] = useState<Memo>(() => ({ ...loadMemo(), ...readAddress(location.search) }));
  /** 모두 지우면 칸에 쓰던 것까지 비운다 */
  const [round, setRound] = useState(0);
  const memo = useMemo<Memo>(() => ({ ...known(), ...Object.fromEntries(Object.entries(written).filter(([, value]) => value)) }), [written]);
  const account = accountOf(memo);
  useEffect(() => {
    saveMemo(written);
  }, [written]);
  useFilledCode(slots, memo, account);

  return (
    <>
      {slots.map(({ field, element }) =>
        createPortal(<MemoSlot key={round} field={field} value={memo[field] ?? ""} account={account} onValue={(value) => setWritten((before) => ({ ...before, [field]: value }))} />, element, field),
      )}
      <MemoWindow onClear={() => {
        setWritten({});
        setRound(round + 1);
      }}>
        {MEMO_FIELDS.map((field) => (
          <MemoRow key={field} name={t(LABEL[field])} value={memo[field]} step={slots.find((slot) => slot.field === field)?.step} />
        ))}
      </MemoWindow>
    </>
  );
}
