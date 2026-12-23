"use client";

import { useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { Blank } from "@/lib/admin/blanks";
import { defaultMessage, isPrivate, type Change } from "@/lib/admin/changes";
import { isDemo } from "@/lib/admin/demo";
import { cn } from "@/lib/utils";
import { FIELD } from "../editor/field";
import { BlankNotice, Notice, PrivateNotice } from "./notices";

/** 버튼에 적힌 말. 진행 상황의 안내도 이 말을 따라 쓴다 */
export function actionOf(change?: Change) {
  if (change && isPrivate(change)) return isDemo ? "비공개로 저장해 보기" : "비공개로 저장하기";
  return isDemo ? "발행해 보기" : "발행하기";
}

type PublishFormProps = {
  change: Change;
  /** 다 확인하기 전에는 undefined */
  problems?: string[];
  blanks?: Blank[];
  isSaving: boolean;
  onPublish: (message: string) => void;
  onMakePublic: () => void;
  children: ReactNode;
};

export function PublishForm({ change, problems, blanks = [], isSaving, onPublish, onMakePublic, children }: PublishFormProps) {
  const box = useRef<HTMLDivElement>(null);
  const [typed, setTyped] = useState<string>();
  const message = typed ?? defaultMessage(change);
  return (
    <div ref={box} tabIndex={-1} className="flex flex-col gap-2 px-4 pt-4 outline-none pb-[18px] lg:px-3.5 lg:pt-0 lg:pb-3.5">
      <textarea
        aria-label="변경 내용 메모"
        value={message}
        onChange={(event) => setTyped(event.target.value)}
        className={cn(FIELD, "thin-scroll block h-[76px] resize-none py-2 leading-normal lg:h-16 lg:text-[13px]")}
      />
      {isPrivate(change) && (
        <PrivateNotice
          isLeaving={change.kind === "edit" && change.post.status === "published"}
          disabled={isSaving || problems === undefined}
          onMakePublic={() => {
            onMakePublic();
            // 누른 단추가 사라지므로 초점을 남겨 둔다
            box.current?.focus();
          }}
        />
      )}
      <div className="grid lg:[&>button]:h-8">
        <Button
          onClick={() => onPublish(message.trim() || defaultMessage(change))}
          disabled={isSaving || change.isStale || problems === undefined || problems.length > 0}
        >
          {isSaving && !isDemo ? (isPrivate(change) ? "저장하는 중…" : "발행하는 중…") : actionOf(change)}
        </Button>
      </div>
      {children}
      {problems && problems.length > 0 && (
        <Notice color="border-hash/50">
          <p className="font-bold text-hash">발행하기 전에 고쳐 주세요</p>
          <ul className="mt-1 flex flex-col gap-1">
            {problems.map((problem) => (
              <li key={problem} className="wrap-anywhere">
                {problem}
              </li>
            ))}
          </ul>
        </Notice>
      )}
      {blanks.length > 0 && <BlankNotice id={change.id} blanks={blanks} />}
    </div>
  );
}
