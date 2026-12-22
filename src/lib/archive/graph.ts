/** 쉰 날이 이보다 길면 갈래를 합쳤다가, 다시 쓸 때 새로 가른다 */
const REST_DAYS = 60;
const DAY = 24 * 60 * 60 * 1000;

export type GraphPost = { category?: string; year: string; date: Date };
type Row<P> = { type: "year"; year: string } | { type: "post"; post: P; lane: number; isTip: boolean };
/** 줄 번호로 나타낸 한 갈래. first 가 가장 최근 글, last 가 가장 오래된 글 */
export type Branch = { category: string; lane: number; first: number; last: number };
type Run = Branch & { oldest: Date; rows: number[] };

/** 최신순 글을 커밋 그래프로 바꾼다. 0번 자리는 해를 잇는 줄기고, 카테고리마다 1번부터 빈자리를 쓴다 */
export function buildGraph<P extends GraphPost>(posts: P[]) {
  const rows: Row<P>[] = [];
  const runs: Run[] = [];
  const latest = new Map<string, Run>();
  let year = "";
  for (const post of posts) {
    if (post.year !== year) rows.push({ type: "year", year: (year = post.year) });
    const row = rows.push({ type: "post", post, lane: 0, isTip: false }) - 1;
    if (!post.category) continue;
    const run = latest.get(post.category);
    if (run && run.oldest.getTime() - post.date.getTime() <= REST_DAYS * DAY) {
      run.last = row;
      run.oldest = post.date;
      run.rows.push(row);
    } else {
      const next = { category: post.category, lane: 0, first: row, last: row, oldest: post.date, rows: [row] };
      latest.set(post.category, next);
      runs.push(next);
    }
  }
  placeInLanes(runs);
  for (const run of runs) {
    for (const index of run.rows) {
      const row = rows[index];
      if (row.type === "post") Object.assign(row, { lane: run.lane, isTip: index === run.first });
    }
  }
  const branches: Branch[] = runs.map(({ category, lane, first, last }) => ({ category, lane, first, last }));
  return { rows, branches, lanes: Math.max(0, ...branches.map(({ lane }) => lane)) + 1 };
}

/** 줄기에서 갈라지고 합쳐지는 앞뒤 한 줄까지 비어 있는 가장 안쪽 자리에 놓는다 */
function placeInLanes(runs: Run[]) {
  const usedUntil: number[] = [];
  for (const run of runs) {
    const free = usedUntil.findIndex((row) => row < run.first - 1);
    const index = free >= 0 ? free : usedUntil.length;
    usedUntil[index] = run.last + 1;
    run.lane = index + 1;
  }
}
