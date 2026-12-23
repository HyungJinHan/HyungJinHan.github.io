const EDIT = "#/edit/";
const CHANGES = "#/changes/";
export const ABOUT_PATH = "#/about";
export const CONNECT_PATH = "#/connect";

/** 글 쓰기 화면을 열면서 바로 갈 곳 */
const PARTS = ["cover", "tags", "photo"] as const;
export type EditPart = (typeof PARTS)[number];

export type Route = { screen: "list" } | { screen: "about" } | { screen: "connect" } | { screen: "edit"; id: string; part?: EditPart } | { screen: "changes"; id: string };

/** 화면은 주소의 # 뒤로 정한다. 정적 사이트라 글마다 주소를 따로 만들 수 없다 */
export const LIST_PATH = "#/";
export const editPath = (id: string, part?: EditPart) => EDIT + encodeURIComponent(id) + (part ? `/${part}` : "");
/** 글을 정하지 않으면 바뀐 글 가운데 첫 번째를 보인다 */
export const changesPath = (id = "") => CHANGES + encodeURIComponent(id);

export function readRoute(hash: string): Route {
  if (hash === ABOUT_PATH) return { screen: "about" };
  if (hash === CONNECT_PATH) return { screen: "connect" };
  try {
    if (hash.startsWith(EDIT)) {
      const [id, part] = hash.slice(EDIT.length).split("/");
      return { screen: "edit", id: decodeURIComponent(id), part: PARTS.find((name) => name === part) };
    }
    if (hash.startsWith(CHANGES)) return { screen: "changes", id: decodeURIComponent(hash.slice(CHANGES.length)) };
  } catch {
    // 잘못 적은 주소면 목록을 보인다
  }
  return { screen: "list" };
}
