/** 본문을 고친 기록. 브라우저의 기록은 단추를 켜고 끌 수 없고 화면이 감춰져 있으면 끊겨서 직접 둔다 */
export type History = {
  past: string[];
  future: string[];
  /** 마지막으로 친 때. 이어서 친 글자는 한 번에 되돌린다 */
  typedAt: number;
};
export const NO_HISTORY: History = { past: [], future: [], typedAt: 0 };

const LIMIT = 200;
const PAUSE = 700;
const GROUP_LENGTH = 30;

type Change = { before: string; after: string; at: number; /** 한글 한 글자를 아직 만드는 중 */ isSameLetter: boolean; /** 찾아서 바꿨다. 한 글자만 달라져도 친 것과 섞지 않는다 */ isReplaced?: boolean };

export function record({ past, typedAt }: History, { before, after, at, isSameLetter, isReplaced }: Change): History {
  const isTyped = !isReplaced && (isSameLetter || Math.abs(after.length - before.length) <= 1);
  const base = past.at(-1);
  const isJoined =
    isTyped &&
    typedAt > 0 &&
    base !== undefined &&
    (isSameLetter || (at - typedAt < PAUSE && Math.abs(before.length - base.length) < GROUP_LENGTH && countLines(before) === countLines(after)));
  return { past: isJoined ? past : [...past, before].slice(-LIMIT), future: [], typedAt: isTyped ? at : 0 };
}

export function undo({ past, future }: History, current: string) {
  const value = past.at(-1);
  if (value === undefined) return null;
  return { value, history: { past: past.slice(0, -1), future: [...future, current], typedAt: 0 } };
}

export function redo({ past, future }: History, current: string) {
  const value = future.at(-1);
  if (value === undefined) return null;
  return { value, history: { past: [...past, current], future: future.slice(0, -1), typedAt: 0 } };
}

const countLines = (text: string) => text.split("\n").length;

/** 달라진 곳의 끝. 되돌린 다음 커서를 둘 자리 */
export function changeEnd(before: string, after: string) {
  const shorter = Math.min(before.length, after.length);
  let head = 0;
  while (head < shorter && before[head] === after[head]) head++;
  let tail = 0;
  while (tail < shorter - head && before.at(-1 - tail) === after.at(-1 - tail)) tail++;
  return after.length - tail;
}
