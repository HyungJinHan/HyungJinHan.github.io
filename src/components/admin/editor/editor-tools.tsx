"use client";

import { DropdownMenu } from "radix-ui";
import { useRef } from "react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { labeledToolStyle, toolStyle } from "@/components/ui/button";
import { useIsMac } from "@/hooks/use-is-mac";
import { BOLD, type Snippet } from "@/lib/admin/insert";
import { shortcutText } from "@/lib/admin/shortcuts";
import { cn } from "@/lib/utils";

const TEXT_TOOLS: { label: string; mark: ReactNode; snippet?: Snippet }[] = [
  { label: "소제목 넣기", mark: <b>H2</b>, snippet: { before: "## ", text: "제목", after: "", block: true } },
  { label: "굵게", mark: <b>B</b>, snippet: BOLD },
  { label: "코드 글씨", mark: <Icon name="code" size={17} />, snippet: { before: "`", text: "코드", after: "`" } },
  // 창을 열어 정한다
  { label: "링크", mark: <Icon name="share" size={16} /> },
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

type PromptMenuProps = { onInsert: (snippet: Snippet) => void; onCancel: () => void };
type EditorToolsProps = PromptMenuProps & { can: { undo: boolean; redo: boolean }; onUndo: () => void; onRedo: () => void; /** 휴대폰에서 목록을 쓰는 중일 때만 있다 */ moves: { in: boolean; out: boolean } | null; onIndent: () => void; onOutdent: () => void; isFinding: boolean; onFind: () => void; onPhoto: () => void; onLink: () => void; /** 정보 화면에만 있다 */ onSkills?: () => void };

export function EditorTools({ can, onUndo, onRedo, moves, onIndent, onOutdent, isFinding, onFind, onInsert, onCancel, onPhoto, onLink, onSkills }: EditorToolsProps) {
  const { t } = useTranslation();
  const isMac = useIsMac();
  return (
    // 누르는 동안 입력칸이 초점을 잃지 않아야 휴대폰의 키보드가 내려가지 않는다
    <div
      role="toolbar"
      aria-label={t("문법 넣기")}
      onMouseDown={(event) => event.preventDefault()}
      className="flex items-center p-1 lg:h-10 lg:px-2.5 lg:py-0"
    >
      <KeyButton icon="undo" label={t("실행 취소")} keys={shortcutText("undo", isMac)} isEnabled={can.undo} onClick={onUndo} />
      <KeyButton icon="redo" label={t("다시 실행")} keys={shortcutText("redo", isMac)} isEnabled={can.redo} onClick={onRedo} />
      <button type="button" aria-label={t("찾아 바꾸기")} title={`${t("찾아 바꾸기")} (${shortcutText("find", isMac)})`} aria-pressed={isFinding} onClick={onFind} className={cn(toolStyle, "aria-pressed:bg-selected aria-pressed:text-text-strong")}>
        <Icon name="search" size={16} />
      </button>
      <Divider />
      {/* 휴대폰에는 Tab 키가 없다 */}
      {moves && (
        <>
          <KeyButton icon="outdent" label={t("내어쓰기")} keys={shortcutText("outdent", isMac)} isEnabled={moves.out} onClick={onOutdent} />
          <KeyButton icon="indent" label={t("들여쓰기")} keys={shortcutText("indent", isMac)} isEnabled={moves.in} onClick={onIndent} />
          <Divider />
        </>
      )}
      <div className="flex min-w-0 flex-1 items-center overflow-x-auto [scrollbar-width:none] lg:gap-0.5">
        <div className="flex shrink-0 items-center max-lg:order-3 lg:gap-0.5">
          {TEXT_TOOLS.map(({ label, mark, snippet }) => (
            <button key={label} type="button" aria-label={t(label)} title={t(label)} aria-haspopup={snippet ? undefined : "dialog"} onClick={() => (snippet ? onInsert(snippet) : onLink())} className={toolStyle}>
              {mark}
            </button>
          ))}
        </div>
        <Divider className="max-lg:order-2" />
        <div className="flex shrink-0 items-center max-lg:order-1 lg:gap-0.5">
          <PromptMenu onInsert={onInsert} onCancel={onCancel} />
          <button type="button" onClick={() => onInsert(CODE)} className={labeledToolStyle}>
            <Icon name="code" size={16} className="hidden lg:block" />
            {t("코드 상자")}
          </button>
          <button type="button" aria-label={t("이미지")} aria-haspopup="dialog" onClick={onPhoto} className={labeledToolStyle}>
            <Icon name="image" size={16} />
            <span className="hidden lg:inline">{t("이미지")}</span>
          </button>
          {onSkills && (
            <button type="button" aria-haspopup="dialog" onClick={onSkills} className={labeledToolStyle}>
              <Icon name="plus" size={15} className="hidden lg:block" />
              {t("기술 아이콘")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

const Divider = ({ className }: { className?: string }) => (
  <span aria-hidden="true" className={cn("mx-1.5 h-[18px] w-px shrink-0 bg-line", className)} />
);

type KeyButtonProps = { icon: "undo" | "redo" | "outdent" | "indent"; label: string; keys: string; isEnabled: boolean; onClick: () => void };

/** disabled 로 끄면 누를 때 입력칸이 초점을 잃어 휴대폰의 키보드가 내려간다 */
const KeyButton = ({ icon, label, keys, isEnabled, onClick }: KeyButtonProps) => (
  <button type="button" aria-label={label} title={`${label} (${keys})`} aria-disabled={!isEnabled} onClick={onClick} className={cn(toolStyle, !isEnabled && "cursor-default opacity-35")}>
    <Icon name={icon} size={16} />
  </button>
);

function PromptMenu({ onInsert, onCancel }: PromptMenuProps) {
  const { t } = useTranslation();
  const chosen = useRef<Snippet | null>(null);
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger className={labeledToolStyle}>
        <Icon name="info" size={16} />
        {t("안내 상자")}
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
              {t(label, { context: "box" })}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
