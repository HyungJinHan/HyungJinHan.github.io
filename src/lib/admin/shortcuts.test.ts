import { expect, test } from "vitest";
import { indent, moveLines, outdent, removeBold, toggleComment, type Edit } from "./edit-lines";
import { changeEnd, NO_HISTORY, record, redo, undo, type History } from "./history";
import { readShortcut } from "./shortcuts";

const run = (source: string, edit: Edit | null) =>
  edit && [source.slice(0, edit.range.from) + edit.text + source.slice(edit.range.to), edit.select.from, edit.select.to];
const caret = (at: number) => ({ from: at, to: at });

test("줄을 들이고 내어도 커서는 보던 글자 옆에 있다", () => {
  expect(run("가\n나다\n라", indent("가\n나다\n라", caret(3)))).toEqual(["가\n  나다\n라", 5, 5]);
  expect(run("가\n  나다", outdent("가\n  나다", caret(5)))).toEqual(["가\n나다", 3, 3]);
  expect(outdent("가", caret(0))).toBeNull();
});

test("여러 줄을 들일 때 빈 줄과 고르지 않은 다음 줄은 두고, 빈 줄 하나면 들인다", () => {
  expect(run("가\n\n나\n다", indent("가\n\n나\n다", { from: 0, to: 5 }))).toEqual(["  가\n\n  나\n다", 0, 8]);
  expect(run("", indent("", caret(0)))).toEqual(["  ", 2, 2]);
});

test("주석은 다시 누르면 풀린다", () => {
  const [text, at] = run("- 가\n  나", toggleComment("- 가\n  나", caret(6)))!;
  expect([text, at]).toEqual(["- 가\n  <!-- 나 -->", 11]);
  expect(run(String(text), toggleComment(String(text), caret(11)))).toEqual(["- 가\n  나", 6, 6]);
});

test("줄을 옮기고, 끝에서는 그대로 둔다", () => {
  expect(run("가\n나나\n다", moveLines("가\n나나\n다", caret(3), "up"))).toEqual(["나나\n가\n다", 1, 1]);
  expect(run("가\n나나\n다", moveLines("가\n나나\n다", caret(3), "down"))).toEqual(["가\n다\n나나", 5, 5]);
  expect(run("가\n나\n다", moveLines("가\n나\n다", { from: 0, to: 4 }, "down"))).toEqual(["다\n가\n나", 2, 5]);
  expect(moveLines("가\n나", caret(0), "up")).toBeNull();
  expect(moveLines("가\n나", caret(2), "down")).toBeNull();
});

test("굵은 글씨를 골라 다시 누르면 푼다", () => {
  expect(run("가 **나** 다", removeBold("가 **나** 다", { from: 4, to: 5 }))).toEqual(["가 나 다", 2, 3]);
  expect(removeBold("가나", { from: 0, to: 1 })).toBeNull();
});

test("이어서 친 글자는 한 번에, 쉬었다 친 글자와 넣은 문법은 따로 되돌린다", () => {
  let history: History = NO_HISTORY;
  let value = "";
  const write = (after: string, at: number, isSameLetter = false) => {
    history = record(history, { before: value, after, at, isSameLetter });
    value = after;
  };
  write("ㄱ", 1000);
  write("가", 3000, true);
  write("가나", 3100);
  write("가나다", 5000);
  write("가나다**굵은 글씨**", 5100);
  expect(history.past).toEqual(["", "가나", "가나다"]);
  const back = undo(history, value)!;
  expect(back.value).toBe("가나다");
  expect(redo(back.history, back.value)!.value).toBe("가나다**굵은 글씨**");
  expect(record(back.history, { before: "가나다", after: "가나", at: 5200, isSameLetter: false }).future).toEqual([]);
  expect(undo(NO_HISTORY, "")).toBeNull();
});

test("찾아서 바꾼 것은 글자 수가 같아도 하나씩 되돌린다", () => {
  const typed = record(NO_HISTORY, { before: "", after: "가", at: 1000, isSameLetter: false });
  const replaced = record(typed, { before: "가", after: "나", at: 1100, isSameLetter: false, isReplaced: true });
  expect(record(replaced, { before: "나", after: "다", at: 1200, isSameLetter: false, isReplaced: true }).past).toEqual(["", "가", "나"]);
});

test("되돌린 자리에 커서를 둔다", () => {
  expect(changeEnd("가 나", "가 다라 나")).toBe(5);
  expect(changeEnd("가 다라 나", "가 나")).toBe(2);
});

test("한글 자판에서도 단축키를 알아본다", () => {
  const press = (key: string, code: string, held: Partial<KeyboardEvent> = {}, isMac = false) =>
    readShortcut({ key, code, ctrlKey: false, metaKey: false, altKey: false, shiftKey: false, ...held }, isMac);
  expect(press("ㄴ", "KeyS", { ctrlKey: true })).toBe("save");
  expect(press("Process", "KeyZ", { ctrlKey: true, shiftKey: true })).toBe("redo");
  expect(press("y", "KeyY", { ctrlKey: true })).toBe("redo");
  expect(press("s", "KeyS", { metaKey: true }, true)).toBe("save");
  expect(press("b", "KeyB", { ctrlKey: true }, true)).toBeUndefined();
  expect(press("Tab", "Tab", { shiftKey: true })).toBe("outdent");
  expect(press("s", "KeyS")).toBeUndefined();
  expect(press("s", "KeyS", { ctrlKey: true, altKey: true })).toBeUndefined();
  expect(press("/", "Slash")).toBeUndefined();
});
