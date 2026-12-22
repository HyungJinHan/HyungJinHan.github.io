const ENOUGH = 0.4;
const DATE = /^\d{4}-\d{2}-\d{2}-/;

const normalize = (text: string) =>
  text
    .normalize("NFC")
    .toLowerCase()
    .replace(/\.(html?|md)$/, "")
    .replace(DATE, "")
    .replace(/[^\p{L}\p{N}]/gu, "");

/** 잘못 적은 주소와 가장 닮은 이름을 찾는다. 비슷한 것이 없으면 undefined */
export function findSimilar<T extends { name: string }>(items: T[], wrong: string) {
  const query = normalize(wrong);
  let best: { item: T; score: number } | undefined;
  for (const item of items) {
    const score = similarity(query, normalize(item.name));
    if (score >= ENOUGH && score > (best?.score ?? 0)) best = { item, score };
  }
  return best?.item;
}

/** 두 글자씩 잘라 겹치는 만큼. 글자가 빠지거나 바뀌어도 점수가 크게 떨어지지 않는다 */
function similarity(a: string, b: string) {
  const left = pairs(a);
  const right = pairs(b);
  if (left.length === 0 || right.length === 0) return 0;
  const rest = [...right];
  let shared = 0;
  for (const pair of left) {
    const index = rest.indexOf(pair);
    if (index < 0) continue;
    rest.splice(index, 1);
    shared += 1;
  }
  return (2 * shared) / (left.length + right.length);
}

const pairs = (text: string) => Array.from({ length: Math.max(0, text.length - 1) }, (_, index) => text.slice(index, index + 2));

/** 두 이름이 처음부터 같은 부분 */
export function commonStart(a: string, b: string) {
  let length = 0;
  while (length < a.length && a[length] === b[length]) length += 1;
  return a.slice(0, length);
}
