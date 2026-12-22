"use client";

import { DropdownMenu } from "radix-ui";
import { useRef } from "react";
import type { ReactNode } from "react";
import { Icon } from "@/components/icons";
import type { Snippet } from "@/lib/admin/insert";
import { cn } from "@/lib/utils";

const TOOL =
  "flex h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded px-1.5 text-[15px] transition-colors hover:bg-hover active:bg-selected lg:h-[30px] lg:min-w-8 lg:text-sm";
const LABELED = cn(TOOL, "px-2 text-sm lg:text-[13px]");

const TEXT_TOOLS: { label: string; mark: ReactNode; snippet: Snippet }[] = [
  { label: "소제목 넣기", mark: <b>H2</b>, snippet: { before: "## ", text: "제목", after: "", block: true } },
  { label: "굵게", mark: <b>B</b>, snippet: { before: "**", text: "굵은 글씨", after: "**" } },
  { label: "코드 글씨", mark: <Icon name="code" size={17} />, snippet: { before: "`", text: "코드", after: "`" } },
  { label: "링크", mark: <Icon name="share" size={16} />, snippet: { before: "[", text: "링크 이름", after: "](https://)" } },
  { label: "목록", mark: <Icon name="list" size={17} />, snippet: { before: "- ", text: "항목", after: "", block: true } },
];

const PROMPTS = [
  { type: "info", label: "정보", color: "bg-link" },
  { type: "tip", label: "팁", color: "bg-syntax-string" },
  { type: "warning", label: "주의", color: "bg-syntax-number" },
  { type: "danger", label: "위험", color: "bg-hash" },
];
const toPrompt = (type: string): Snippet => ({ before: "> ", text: "내용", after: `\n{: .prompt-${type}}`, block: true });

const CODE: Snippet = { before: "```ts\n", text: "코드를 입력하세요", after: '\n```\n{: file="파일이름.ts"}', block: true };
const IMAGE: Snippet = { before: "![", text: "이미지 설명", after: "](/assets/img/이미지.png)", block: true };

type EditorToolsProps = { onInsert: (snippet: Snippet) => void; onCancel: () => void };

export function EditorTools({ onInsert, onCancel }: EditorToolsProps) {
  return (
    // 누르는 동안 입력칸이 초점을 잃지 않아야 휴대폰의 키보드가 내려가지 않는다
    <div
      role="toolbar"
      aria-label="문법 넣기"
      onMouseDown={(event) => event.preventDefault()}
      className="flex items-center overflow-x-auto p-1 [scrollbar-width:none] lg:h-10 lg:gap-0.5 lg:px-2.5 lg:py-0"
    >
      <div className="flex shrink-0 items-center max-lg:order-3 lg:gap-0.5">
        {TEXT_TOOLS.map(({ label, mark, snippet }) => (
          <button key={label} type="button" aria-label={label} title={label} onClick={() => onInsert(snippet)} className={TOOL}>
            {mark}
          </button>
        ))}
      </div>
      <span aria-hidden="true" className="mx-1.5 h-[18px] w-px shrink-0 bg-line max-lg:order-2" />
      <div className="flex shrink-0 items-center max-lg:order-1 lg:gap-0.5">
        <PromptMenu onInsert={onInsert} onCancel={onCancel} />
        <button type="button" onClick={() => onInsert(CODE)} className={LABELED}>
          <Icon name="code" size={16} className="hidden lg:block" />
          코드 상자
        </button>
        <button type="button" aria-label="이미지" onClick={() => onInsert(IMAGE)} className={LABELED}>
          <Icon name="image" size={16} />
          <span className="hidden lg:inline">이미지</span>
        </button>
      </div>
    </div>
  );
}

function PromptMenu({ onInsert, onCancel }: EditorToolsProps) {
  const chosen = useRef<Snippet | null>(null);
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger className={LABELED}>
        <Icon name="info" size={16} />
        안내 상자
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={4}
          collisionPadding={8}
          // 메뉴가 닫히며 초점을 옮긴 다음에 넣어야 넣은 자리가 골라져 있다
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (chosen.current) onInsert(chosen.current);
            else onCancel();
            chosen.current = null;
          }}
          className="z-50 w-[170px] rounded-md border border-field-line bg-widget p-[5px] text-text shadow-[0_4px_16px_rgb(0_0_0/.3)] outline-none data-[state=open]:animate-pop-in"
        >
          {PROMPTS.map(({ type, label, color }) => (
            <DropdownMenu.Item
              key={type}
              onSelect={() => {
                chosen.current = toPrompt(type);
              }}
              className="flex h-11 cursor-pointer items-center gap-2.5 rounded px-2.5 text-[15px] outline-none data-highlighted:bg-hover lg:h-8 lg:text-[13px]"
            >
              <span aria-hidden="true" className={cn("size-2.5 rounded-full", color)} />
              {label}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
