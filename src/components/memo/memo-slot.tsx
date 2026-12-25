"use client";

import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { accountUrl, readValue, type MemoField } from "@/lib/connect-memo";
import { cn } from "@/lib/utils";
import { EXAMPLE, LABEL } from "./labels";

type MemoSlotProps = { field: MemoField; value: string; account?: string; onValue: (value: string) => void };

/** 글 안의 붙여 넣는 칸. 맞는 값이면 메모에 담는다 */
export function MemoSlot({ field, value, account, onValue }: MemoSlotProps) {
  const { t } = useTranslation();
  const id = useId();
  /** 칸을 떠날 때까지는 쓴 그대로 보인다 */
  const [typed, setTyped] = useState<string>();
  const [problem, setProblem] = useState<string>();
  const finish = () => {
    if (typed === undefined) return;
    const { problem: found } = readValue(field, typed);
    setProblem(found);
    if (!found) setTyped(undefined);
  };
  return (
    <div className="my-3 rounded-md border border-dashed border-accent px-2.5 py-2 text-sm">
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
        <label htmlFor={id} className="font-bold text-text-strong max-lg:w-full">
          {t(LABEL[field])}
        </label>
        <input
          id={id}
          type="text"
          inputMode={field === "number" ? "numeric" : field === "clientId" ? "text" : "url"}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          placeholder={EXAMPLE[field]}
          aria-invalid={problem ? true : undefined}
          aria-describedby={problem ? `${id}-problem` : undefined}
          value={typed ?? value}
          onChange={(event) => {
            const next = readValue(field, event.target.value);
            setTyped(event.target.value);
            // 한 글자씩 쓰는 동안에는 알리지 않는다
            setProblem((event.nativeEvent as InputEvent).inputType === "insertFromPaste" ? next.problem : undefined);
            onValue(next.value);
          }}
          onBlur={finish}
          onKeyDown={(event) => event.key === "Enter" && !event.nativeEvent.isComposing && finish()}
          className={cn(
            "h-11 min-w-0 flex-1 rounded border border-field-line bg-field px-2.5 font-mono text-base text-text-strong outline-none placeholder:text-text-dim focus:border-accent lg:h-[34px] lg:text-[13px]",
            problem && "border-danger focus:border-danger",
          )}
        />
        {field === "number" && account && (
          <a href={accountUrl(account)} target="_blank" rel="noopener noreferrer" className="flex h-11 items-center lg:h-auto">
            {t("내 번호 보기")}
          </a>
        )}
      </div>
      {problem && (
        <p id={`${id}-problem`} role="alert" className="mt-1.5! mb-0! text-[13px] text-hash">
          {t(problem)}
        </p>
      )}
    </div>
  );
}
