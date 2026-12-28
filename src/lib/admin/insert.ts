import type { Edit } from "./edit-lines";
import { tRaw } from "@/lib/i18n";
import type { Range } from "@/lib/search/find";

/** 본문에 넣는 문법. text 자리는 고른 글자가 있으면 그것으로 바뀐다 */
export type Snippet = { before: string; text: string; after: string; block?: boolean };
export type { Range };

/** 넣어 둔 예시 말도 화면의 언어로 바꾼다. 본문의 {{ }} 는 문법이라 건드리지 않는다 */
export const localize = <T extends Snippet>(snippet: T): T => ({
  ...snippet,
  before: tRaw(snippet.before),
  text: tRaw(snippet.text),
  after: tRaw(snippet.after),
});

export const BOLD: Snippet = { before: "**", text: "굵은 글씨", after: "**" };

/** 넣을 글과 넣은 뒤 골라 둘 자리를 정한다. 상자처럼 한 덩어리인 문법은 앞뒤 줄과 띄운다 */
export function planInsert(source: string, { from, to }: Range, { before, text, after, block }: Snippet, keepSelected = true) {
  const head = source.slice(0, from);
  const lead = !block || head === "" || head.endsWith("\n\n") ? "" : head.endsWith("\n") ? "\n" : "\n\n";
  const middle = (keepSelected && source.slice(from, to)) || text;
  const start = from + lead.length + before.length;
  return {
    value: `${lead}${before}${middle}${after}${block ? "\n" : ""}`,
    select: { from: start, to: start + middle.length },
  };
}

/** 쓰던 문단 안이 아니라 그 다음에 넣을 자리. 덩어리가 아니면 커서 자리 */
export function placeAfter(source: string, caret: number, { block }: Snippet): Range {
  const end = block ? source.indexOf("\n\n", caret) : caret;
  const at = end < 0 ? source.length : end;
  return { from: at, to: at };
}

/** 사진처럼 한 줄을 차지하는 것을 커서 자리에 넣는다. 글 중간이면 쓰던 문단 다음에 넣고, 뒤에 오는 글과 띄운다 */
export function insertBlock(field: HTMLTextAreaElement, text: string) {
  const { value, selectionEnd: caret } = field;
  const isLineStart = caret === 0 || value[caret - 1] === "\n";
  const at = isLineStart ? caret : placeAfter(value, caret, { before: "", text: "", after: "", block: true }).from;
  const rest = value.slice(at);
  insertSnippet(field, { before: text, text: "", after: rest && !rest.startsWith("\n") ? "\n" : "", block: true }, { from: at, to: at });
}

/** 고른 자리에 넣는다. replace 를 주면 그 자리를 지우고 넣는다 */
export function insertSnippet(field: HTMLTextAreaElement, snippet: Snippet, replace?: Range) {
  const range = replace ?? { from: field.selectionStart, to: field.selectionEnd };
  const { value, select } = planInsert(field.value, range, localize(snippet), !replace);
  replaceText(field, range, value, select);
}

export function replaceText(field: HTMLTextAreaElement, range: Range, text: string, select: Range) {
  field.focus();
  field.setSelectionRange(range.from, range.to);
  // 브라우저의 입력 기능으로 넣어야 넣은 자리까지 화면이 따라간다. 휴대폰에서 다른 탭을 보는 동안에는 입력칸이 감춰져 있어 쓸 수 없다
  if (!field.offsetParent || !document.execCommand(text ? "insertText" : "delete", false, text)) {
    field.setRangeText(text, range.from, range.to, "end");
    field.dispatchEvent(new InputEvent("input", { bubbles: true }));
  }
  field.setSelectionRange(select.from, select.to);
}

/** 고친 결과를 입력칸에 넣는다. 고칠 것이 없으면 false */
export const applyEdit = <T extends unknown[]>(edit: (source: string, selected: Range, ...rest: T) => Edit | null) => (field: HTMLTextAreaElement, ...rest: T) => {
  const result = edit(field.value, { from: field.selectionStart, to: field.selectionEnd }, ...rest);
  if (result) replaceText(field, result.range, result.text, result.select);
  return result !== null;
};
