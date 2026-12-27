/** 미니맵의 맨 위 여백 */
export const PAD = 8;

export type Layout = {
  /** 페이지 맨 위에서 글이 시작하는 곳까지 */
  top: number;
  height: number;
  /** 화면에서 미니맵이 붙는 높이. 글이 보이기 시작하는 곳과 같다 */
  viewTop: number;
  viewHeight: number;
  /** 글을 줄인 비율 */
  scale: number;
};

/** 글의 끝이 화면 바닥에 닿는 스크롤 위치 */
const lastScroll = ({ top, height, viewTop, viewHeight }: Layout) => Math.max(0, top + height - viewTop - viewHeight);

/** 미니맵이 한 화면에 다 들어오지 않아 밀려 올라가는 길이 */
const overflow = ({ height, scale, viewHeight }: Layout) => Math.max(0, height * scale + PAD * 2 - viewHeight);

/** 미니맵 그림을 올릴 길이와, 지금 보는 곳을 나타내는 네모의 자리 */
export function place(scroll: number, layout: Layout) {
  const { top, height, viewTop, viewHeight, scale } = layout;
  const last = lastScroll(layout);
  const offset = last > 0 ? overflow(layout) * Math.min(1, scroll / last) : 0;
  // 글이 탭 아래에 닿기 전에도 네모가 손을 따라오게 0 보다 위도 센다
  const start = scroll + viewTop - top;
  // 댓글까지 내려가면 글 끝에 머문다
  const y = Math.max(0, Math.min(start, Math.max(0, height - viewHeight)) * scale + PAD - offset);
  return { offset, y, height: Math.min(viewHeight, height) * scale };
}

/** 미니맵의 y 를 눌렀을 때 그곳이 화면 가운데에 오는 스크롤 위치 */
export function scrollAt(y: number, offset: number, layout: Layout) {
  const target = layout.top + (y - PAD + offset) / layout.scale - layout.viewTop - layout.viewHeight / 2;
  return Math.max(0, Math.min(target, lastScroll(layout)));
}

/** 네모를 moved 만큼 끌었을 때의 스크롤 위치. 네모가 손을 그대로 따라오게 한다 */
export function scrollBy(from: number, moved: number, layout: Layout) {
  const last = lastScroll(layout);
  if (last === 0) return 0;
  const speed = layout.scale - overflow(layout) / last;
  return Math.max(0, Math.min(Math.min(from, last) + moved / speed, last));
}
