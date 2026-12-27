import { samePath } from "@/lib/posts/find";
import { originalPath } from "@/lib/posts/translation";

export type Tab = { path: string; /** 글 목록에 없는 글의 제목 */ title?: string };

/** 같은 글은 언어가 달라도 탭 하나에 연다 */
export const isSameTab = (a: string, b: string) => samePath(originalPath(a), originalPath(b));

/** 이미 연 것이면 그 자리에, 아니면 맨 끝에 */
export function withTab(tabs: Tab[], tab: Tab): Tab[] {
  const index = tabs.findIndex(({ path }) => isSameTab(path, tab.path));
  return index < 0 ? [...tabs, tab] : tabs.with(index, tab);
}

/** 보던 탭을 닫으면 갈 곳. 오른쪽, 없으면 왼쪽, 그것도 없으면 홈 */
export function nextOf(tabs: Tab[], path: string) {
  const index = tabs.findIndex((tab) => isSameTab(tab.path, path));
  return (index < 0 ? tabs.at(-1) : (tabs[index + 1] ?? tabs[index - 1]))?.path ?? "/";
}
