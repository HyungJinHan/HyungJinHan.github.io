/** 이보다 많이 다르면 한 줄씩 맞춰 보지 않고 통째로 바뀐 것으로 본다 */
const LIMIT = 3000;

/** a 의 줄마다 b 에서 짝이 되는 줄의 자리. 짝이 없으면 -1 (마이어스 알고리즘) */
export function matchLines(a: string[], b: string[]) {
  const pairs = new Int32Array(a.length).fill(-1);
  let head = 0;
  while (head < a.length && head < b.length && a[head] === b[head]) pairs[head] = head++;
  let aEnd = a.length;
  let bEnd = b.length;
  while (aEnd > head && bEnd > head && a[aEnd - 1] === b[bEnd - 1]) pairs[--aEnd] = --bEnd;
  const width = aEnd - head;
  const height = bEnd - head;
  if (!width || !height) return pairs;

  // reach[k] 는 대각선 k 를 따라 가장 멀리 간 자리. 걸음마다 남겨 두었다가 거꾸로 되짚는다
  const most = Math.min(width + height, LIMIT);
  const reach = new Int32Array(2 * most + 3);
  const at = (k: number) => k + most + 1;
  const history: Int32Array[] = [];
  const cameDown = (row: (k: number) => number, k: number, step: number) => k === -step || (k !== step && row(k - 1) < row(k + 1));
  for (let step = 0; step <= most; step++) {
    history.push(reach.slice(at(-step - 1), at(step + 1) + 1));
    for (let k = -step; k <= step; k += 2) {
      let x = cameDown((key) => reach[at(key)], k, step) ? reach[at(k + 1)] : reach[at(k - 1)] + 1;
      while (x < width && x - k < height && a[head + x] === b[head + x - k]) x++;
      reach[at(k)] = x;
      if (x < width || x - k < height) continue;
      let y = height;
      for (let back = step; back >= 0; back--) {
        const row = (key: number) => history[back][key + back + 1];
        const line = x - y;
        const from = cameDown(row, line, back) ? line + 1 : line - 1;
        const start = back === 0 ? 0 : from > line ? row(from) : row(from) + 1;
        while (x > start) pairs[head + --x] = head + --y;
        if (from > line) y--;
        else x--;
      }
      return pairs;
    }
  }
  return pairs;
}
