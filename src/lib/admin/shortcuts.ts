export type ShortcutId = "save" | "undo" | "redo" | "publish" | "find" | "bold" | "link" | "indent" | "outdent" | "moveUp" | "moveDown" | "comment";

/** id 가 없는 것은 안내만 한다. Mod 는 맥에서 ⌘, 나머지에서 Ctrl */
type Shortcut = { id?: ShortcutId; label: string; keys: string[] };

/** 단축키 탭과 실제 동작이 함께 쓴다 */
export const SHORTCUTS: { group: string; items: Shortcut[] }[] = [
  {
    group: "기본",
    items: [
      { id: "save", label: "저장", keys: ["Mod", "S"] },
      { id: "undo", label: "실행 취소", keys: ["Mod", "Z"] },
      { id: "redo", label: "다시 실행", keys: ["Mod", "Shift", "Z"] },
      { id: "find", label: "찾아 바꾸기", keys: ["Mod", "F"] },
      { id: "publish", label: "업로드 준비로 가기", keys: ["Mod", "Enter"] },
    ],
  },
  {
    group: "글자",
    items: [
      { id: "bold", label: "굵게", keys: ["Mod", "B"] },
      { id: "link", label: "링크", keys: ["Mod", "K"] },
      { label: "고른 글자에 주소를 붙여 링크로", keys: ["Mod", "V"] },
      { label: "고른 글자를 기울임으로 (두 번 누르면 굵게)", keys: ["*"] },
      { label: "고른 글자에 취소선 긋기", keys: ["~"] },
      { label: "고른 글자를 코드로 감싸기", keys: ["`"] },
      { label: "고른 글자를 괄호로 감싸기", keys: ["("] },
      { label: "문법 넣기", keys: ["/"] },
    ],
  },
  {
    group: "줄",
    items: [
      { id: "indent", label: "들여쓰기", keys: ["Tab"] },
      { id: "outdent", label: "내어쓰기", keys: ["Shift", "Tab"] },
      { id: "moveUp", label: "줄 위로 옮기기", keys: ["Alt", "ArrowUp"] },
      { id: "moveDown", label: "줄 아래로 옮기기", keys: ["Alt", "ArrowDown"] },
      { id: "comment", label: "주석으로 바꾸기", keys: ["Mod", "/"] },
    ],
  },
];

type Keys = Pick<KeyboardEvent, "key" | "code" | "ctrlKey" | "metaKey" | "altKey" | "shiftKey">;

const ALL = SHORTCUTS.flatMap(({ items }) => items);

/** 한글 자판에서는 key 가 ㄴ 처럼 들어와 자판의 자리로 읽는다 */
function readKey({ key, code }: Keys) {
  if (key.length > 1 && key !== "Process") return key;
  if (/^[a-z/]$/i.test(key)) return key.toUpperCase();
  return code === "Slash" ? "/" : code.replace(/^Key/, "");
}

export function readShortcut(event: Keys, isMac: boolean): ShortcutId | undefined {
  if (isMac ? event.ctrlKey : event.metaKey) return undefined;
  const held = { Mod: isMac ? event.metaKey : event.ctrlKey, Shift: event.shiftKey, Alt: event.altKey };
  const key = readKey(event);
  if (!isMac && key === "Y" && held.Mod && !held.Shift && !held.Alt) return "redo";
  return ALL.find(
    ({ id, keys }) =>
      id && keys.at(-1) === key && Object.entries(held).every(([name, isHeld]) => keys.includes(name) === isHeld),
  )?.id;
}

const MAC: Record<string, string> = { Mod: "⌘", Shift: "⇧", Alt: "⌥" };
const NAMES: Record<string, string> = { Mod: "Ctrl", ArrowUp: "↑", ArrowDown: "↓" };

export const keyName = (key: string, isMac: boolean) => (isMac && MAC[key]) || NAMES[key] || key;

export function shortcutText(id: ShortcutId, isMac: boolean) {
  const keys = ALL.find((item) => item.id === id)!.keys.map((key) => keyName(key, isMac));
  return keys.join(isMac ? "" : "+");
}
