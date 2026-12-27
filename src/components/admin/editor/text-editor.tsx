"use client";

import { memo, useEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { useIsMac } from "@/hooks/use-is-mac";
import type { useTextHistory } from "@/hooks/use-text-history";
import { continueLine } from "@/lib/admin/continue-line";
import { indent, moveLines, outdent, removeBold, toggleComment, type Edit } from "@/lib/admin/edit-lines";
import { BOLD, insertSnippet, replaceText, type Range } from "@/lib/admin/insert";
import { readLines, type LineKind } from "@/lib/admin/lines";
import { pasteTable } from "@/lib/admin/paste-table";
import { readShortcut, type ShortcutId } from "@/lib/admin/shortcuts";
import { searchAll } from "@/lib/admin/symbols";
import { findSlash, type Syntax } from "@/lib/admin/syntax";
import { linkSelected, wrapSelected } from "@/lib/admin/wrap-text";
import { splitFound } from "@/lib/search/find";
import { cn } from "@/lib/utils";
import { FileDrop } from "./file-drop";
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

const applyEdit = <T extends unknown[]>(edit: (source: string, selected: Range, ...rest: T) => Edit | null) => (field: HTMLTextAreaElement, ...rest: T) => {
  const result = edit(field.value, { from: field.selectionStart, to: field.selectionEnd }, ...rest);
  if (result) replaceText(field, result.range, result.text, result.select);
  return result !== null;
};
/** 커서 자리에서 줄 하나만 바꿨다. 붙여 넣거나 되돌린 것은 아니다 */
const isNewLine = (before: string, { value, selectionStart: caret }: HTMLTextAreaElement) =>
  value[caret - 1] === "\n" && value.length === before.length + 1 && value.slice(0, caret - 1) + value.slice(caret) === before;
const caretLine = ({ value, selectionStart }: HTMLTextAreaElement) => value.slice(0, selectionStart).split("\n").length;
const unbold = applyEdit(removeBold);
const wrap = applyEdit(wrapSelected);
const pasteLink = applyEdit(linkSelected);
const continueList = applyEdit((source, { from }) => continueLine(source, from));

/** 본문의 글자를 바꾸는 단축키 */
const EDITS: Partial<Record<ShortcutId, (field: HTMLTextAreaElement) => void>> = {
  bold: (field) => unbold(field) || insertSnippet(field, BOLD),
  indent: applyEdit(indent),
  outdent: applyEdit(outdent),
  moveUp: applyEdit((source, selected) => moveLines(source, selected, "up")),
  moveDown: applyEdit((source, selected) => moveLines(source, selected, "down")),
  comment: applyEdit(toggleComment),
};

type TextEditorProps = {
  field: RefObject<HTMLTextAreaElement | null>;
  value: string;
  /** / 메뉴에 나오는 문법 */
  syntax: Syntax[];
  history: ReturnType<typeof useTextHistory>;
  /** 본문에서 찾는 말과 지금 보는 자리 */
  find?: { word: string; current?: Range; moves: number };
  /** 커서가 있는 줄. 1부터 센다. 눌러서 옮겼으면 isPressed 가 true */
  onCaret: (line: number, isPressed: boolean) => void;
  onFiles: (files: File[]) => void;
  /** 창을 열어 정하는 문법 */
  onDialog: (dialog: NonNullable<Syntax["dialog"]>) => void;
};
type Slash = { from: number; query: string; line: number };

/** 글자색은 아래에 깔린 줄들이 보이고, 그 위에 투명한 입력칸을 똑같은 크기로 겹친다 */
export function TextEditor({ field, value, syntax, history, find, onCaret, onFiles, onDialog }: TextEditorProps) {
  const { t } = useTranslation();
  const [slash, setSlash] = useState<Slash | null>(null);
  const [active, setActive] = useState(0);
  /** Esc 로 닫은 자리에서는 다시 열지 않는다 */
  const dismissed = useRef(-1);
  const items = slash ? searchAll(syntax, slash.query) : [];
  /** 찾는 것이 없을 때 Enter 와 Tab 은 본문에서 하던 대로 한다 */
  const canChoose = items.length > 0;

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
    const typed = { from: slash.from, to: slash.from + 1 + slash.query.length };
    setSlash(null);
    if (!item.dialog) return insertSnippet(element, item, typed);
    replaceText(element, typed, "", { from: slash.from, to: slash.from });
    onDialog(item.dialog);
  };

  /** 한글 한 글자를 만드는 동안의 두 번째 입력부터 true */
  const isSameLetter = useRef(false);
  /** Esc 다음의 Tab 은 들여쓰지 않고 다음 칸으로 넘어간다. 그러지 않으면 키보드로 본문을 벗어날 수 없다 */
  const isLeaving = useRef(false);
  const isMac = useIsMac();
  /** Shift 와 함께 누른 Enter 는 줄만 내린다 */
  const isPlainEnter = useRef(false);

  // 메뉴나 휴대폰을 흔들어 되돌릴 때도 같은 기록을 쓴다. 휴대폰 키보드는 누른 키를 알려 주지 않기도 해서, 감싸는 글자도 여기서 읽는다
  useEffect(() => {
    const element = field.current;
    const handle = (event: InputEvent) => {
      if (element && event.inputType === "insertText" && event.cancelable && event.data && wrap(element, event.data)) return event.preventDefault();
      if (event.inputType !== "historyUndo" && event.inputType !== "historyRedo") return;
      event.preventDefault();
      if (event.inputType === "historyUndo") history.undo();
      else history.redo();
    };
    element?.addEventListener("beforeinput", handle);
    return () => element?.removeEventListener("beforeinput", handle);
  }, [field, history]);

  const moves = find?.moves;
  // 찾은 곳으로 옮길 때만 따라간다. 본문을 쓰는 동안에는 화면이 움직이지 않는다
  useEffect(() => {
    const scroller = field.current?.parentElement?.parentElement;
    const place = moves === undefined ? null : scroller?.querySelector("mark[data-current]")?.getBoundingClientRect();
    if (!scroller || !place) return;
    const area = scroller.getBoundingClientRect();
    if (place.top < area.top + 8 || place.bottom > area.bottom - 40) scroller.scrollBy({ top: place.top - area.top - area.height / 3 });
  }, [field, moves]);

  /** 휴대폰 키보드는 Enter 를 누른 것을 알려 주지 않기도 해서, 줄이 바뀐 다음에 잇는다. 되돌릴 때는 바뀐 줄과 함께 되돌린다 */
  const continueAfter = (element: HTMLTextAreaElement) =>
    queueMicrotask(() => {
      isSameLetter.current = true;
      continueList(element);
      isSameLetter.current = false;
    });

  const runShortcut = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    const element = event.currentTarget;
    const id = readShortcut(event.nativeEvent, isMac);
    const run = id === "link" ? () => onDialog("link") : id && EDITS[id];
    const isTab = event.key === "Tab";
    if ((!run && id !== "undo" && id !== "redo") || (isTab && (canChoose || isLeaving.current))) {
      if (event.key !== "Shift") isLeaving.current = event.key === "Escape" && !slash;
      return false;
    }
    event.preventDefault();
    // 만들던 한글을 끝맺은 다음에 고쳐야 그 글자가 엉뚱한 자리에 남지 않는다
    if (event.nativeEvent.isComposing) {
      element.blur();
      element.focus();
    }
    if (run) run(element);
    else if (id === "undo") history.undo();
    else history.redo();
    return true;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    isPlainEnter.current = event.key === "Enter" && event.shiftKey;
    if (runShortcut(event)) return;
    // 한글을 조합하는 중의 Enter 는 글자를 마치는 키다
    if (!slash || event.nativeEvent.isComposing || (!canChoose && event.key !== "Escape")) return;
    const move = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (move) setActive((active + move + items.length) % items.length);
    else if (event.key === "Enter" || event.key === "Tab") choose(items[active]);
    else if (event.key === "Escape") {
      dismissed.current = slash.from;
      setSlash(null);
    } else return;
    event.preventDefault();
  };

  const before = find?.current && value.slice(0, find.current.from);
  const currentLine = before === undefined ? -1 : before.split("\n").length - 1;
  const currentColumn = before === undefined ? undefined : before.length - before.lastIndexOf("\n") - 1;

  return (
    <FileDrop onFiles={onFiles} className="relative min-h-0 flex-1">
      {(count) => (
        <>
          <div className="h-full overflow-x-hidden overflow-y-auto overscroll-contain">
            <div className="relative min-h-full pt-3 pb-24">
              <div aria-hidden="true">
                {readLines(value).map(({ text, kind }, index) => (
                  <Line key={index} number={index + 1} text={text} kind={kind} word={find?.word} current={index === currentLine ? currentColumn : undefined} />
                ))}
              </div>
              <textarea
                ref={field}
                aria-label={t("본문")}
                aria-controls={canChoose ? "slash-menu" : undefined}
                aria-activedescendant={canChoose ? `slash-${active}` : undefined}
                placeholder={t("내용을 쓰거나 / 를 눌러 문법을 넣으세요")}
                spellCheck={false}
                autoCapitalize="off"
                autoCorrect="off"
                autoComplete="off"
                value={value}
                onChange={(event) => {
                  const isEnter = isNewLine(value, event.target) && !isPlainEnter.current;
                  history.write(event.target.value, isSameLetter.current);
                  isSameLetter.current = (event.nativeEvent as InputEvent).isComposing;
                  follow(event.target);
                  if (isEnter) continueAfter(event.target);
                }}
                onSelect={(event) => {
                  follow(event.currentTarget);
                  onCaret(caretLine(event.currentTarget), false);
                }}
                onClick={(event) => onCaret(caretLine(event.currentTarget), true)}
                onKeyDown={handleKeyDown}
                onCompositionStart={() => {
                  isSameLetter.current = false;
                }}
                onCompositionEnd={() => {
                  isSameLetter.current = false;
                }}
                onPaste={(event) => {
                  if (pasteLink(event.currentTarget, event.clipboardData.getData("text/plain"))) return event.preventDefault();
                  if (pasteTable(event.currentTarget, event.clipboardData.getData("text/html"))) return event.preventDefault();
                  const files = [...event.clipboardData.files];
                  // 워드나 웹에서 복사한 글에는 그림도 함께 들어 있다. 그때는 글을 붙인다
                  if (!files.length || event.clipboardData.types.includes("text/plain")) return;
                  event.preventDefault();
                  onFiles(files);
                }}
                onBlur={() => {
                  setSlash(null);
                  isLeaving.current = false;
                }}
                className="editor-text absolute inset-0 size-full resize-none overflow-hidden bg-transparent pt-3 pb-24 text-transparent caret-text-strong outline-none placeholder:text-text-dim selection:bg-accent/40 selection:text-transparent"
              />
            </div>
          </div>
          {slash && <SlashMenu query={slash.query} items={items} active={active} line={slash.line} field={field} onChoose={choose} />}
          {count > 0 && <DropNotice count={count} />}
        </>
      )}
    </FileDrop>
  );
}

const DropNotice = ({ count }: { count: number }) => {
  const { t } = useTranslation();
  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex animate-fade-in flex-col items-center justify-center gap-2.5 rounded-lg border-2 border-dashed border-accent bg-[color-mix(in_srgb,var(--editor)_88%,var(--accent))] text-text-strong">
      <Icon name="image" size={36} className="text-accent" />
      <span className="font-medium">{t("여기에 놓으면 커서 자리에 넣습니다")}</span>
      <span className="text-[13px] text-text-dim">{t("사진 {{count}}장", { count })}</span>
    </div>
  );
};

type LineProps = { number: number; text: string; kind: LineKind; /** 찾는 말 */ word?: string; /** 이 줄에서 지금 보는 자리 */ current?: number };

const Line = memo(function Line({ number, text, kind, word, current }: LineProps) {
  return (
    <div data-number={number} className={cn("editor-text editor-line", COLORS[kind])}>
      {text
        ? splitFound(text, word ?? "").map((part, index) =>
            part.from === undefined ? (
              part.text
            ) : (
              <mark key={index} data-current={part.from === current || undefined} className="bg-syntax-number/30 text-inherit data-current:bg-primary data-current:text-white">
                {part.text}
              </mark>
            ),
          )
        : "\u200b"}
    </div>
  );
});
