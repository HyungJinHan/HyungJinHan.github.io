"use client";

import { memo, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { insertSnippet } from "@/lib/admin/insert";
import { readLines, type LineKind } from "@/lib/admin/lines";
import { findSlash, searchSyntax, type Syntax } from "@/lib/admin/syntax";
import { cn } from "@/lib/utils";
import { SlashMenu } from "./slash-menu";

const COLORS: Record<LineKind, string | undefined> = {
  text: undefined,
  heading: "text-hash",
  quote: "text-text-dim",
  attribute: "text-syntax-keyword",
  fence: "text-text-dim",
  code: "text-syntax-string",
  image: "text-link",
};

type TextEditorProps = { field: RefObject<HTMLTextAreaElement | null>; value: string; onChange: (value: string) => void };
type Slash = { from: number; query: string; line: number };

/** 글자색은 아래에 깔린 줄들이 보이고, 그 위에 투명한 입력칸을 똑같은 크기로 겹친다 */
export function TextEditor({ field, value, onChange }: TextEditorProps) {
  const [slash, setSlash] = useState<Slash | null>(null);
  const [active, setActive] = useState(0);
  /** Esc 로 닫은 자리에서는 다시 열지 않는다 */
  const dismissed = useRef(-1);
  const items = slash ? searchSyntax(slash.query) : [];
  const isOpen = slash !== null && items.length > 0;

  const follow = (element: HTMLTextAreaElement) => {
    const { value: text, selectionStart: caret, selectionEnd } = element;
    const found = caret === selectionEnd ? findSlash(text, caret) : null;
    if (!found) dismissed.current = -1;
    if (!found || found.from === dismissed.current) return setSlash(null);
    if (slash?.from === found.from && slash.query === found.query) return;
    setSlash({ ...found, line: text.slice(0, caret).split("\n").length - 1 });
    setActive(0);
  };

  const choose = (item: Syntax) => {
    const element = field.current;
    if (!element || !slash) return;
    insertSnippet(element, item, { from: slash.from, to: slash.from + 1 + slash.query.length });
    setSlash(null);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    // 한글을 조합하는 중의 Enter 는 글자를 마치는 키다
    if (!isOpen || event.nativeEvent.isComposing) return;
    const move = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (move) setActive((active + move + items.length) % items.length);
    else if (event.key === "Enter" || event.key === "Tab") choose(items[active]);
    else if (event.key === "Escape") {
      dismissed.current = slash.from;
      setSlash(null);
    } else return;
    event.preventDefault();
  };

  return (
    <div className="relative h-full">
      <div className="thin-scroll h-full overflow-x-hidden overflow-y-auto overscroll-contain">
        <div className="relative min-h-full pt-3 pb-24">
          <div aria-hidden="true">
            {readLines(value).map(({ text, kind }, index) => (
              <Line key={index} number={index + 1} text={text} kind={kind} />
            ))}
          </div>
          <textarea
            ref={field}
            aria-label="본문"
            aria-controls={isOpen ? "slash-menu" : undefined}
            aria-activedescendant={isOpen ? `slash-${active}` : undefined}
            placeholder="내용을 쓰거나 / 를 눌러 문법을 넣으세요"
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            value={value}
            onChange={(event) => {
              onChange(event.target.value);
              follow(event.target);
            }}
            onSelect={(event) => follow(event.currentTarget)}
            onKeyDown={handleKeyDown}
            onBlur={() => setSlash(null)}
            className="editor-text absolute inset-0 size-full resize-none overflow-hidden bg-transparent pt-3 pb-24 text-transparent caret-text-strong outline-none placeholder:text-text-dim selection:bg-accent/40 selection:text-transparent"
          />
        </div>
      </div>
      {isOpen && <SlashMenu items={items} active={active} line={slash.line} field={field} onChoose={choose} />}
    </div>
  );
}

const Line = memo(function Line({ number, text, kind }: { number: number; text: string; kind: LineKind }) {
  return (
    <div data-number={number} className={cn("editor-text editor-line", COLORS[kind])}>
      {text || "\u200b"}
    </div>
  );
});
