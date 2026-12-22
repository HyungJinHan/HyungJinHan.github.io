const EDIT = "#/edit/";

/** 화면은 주소의 # 뒤로 정한다. 정적 사이트라 글마다 주소를 따로 만들 수 없다 */
export const LIST_PATH = "#/";
export const editPath = (id: string) => EDIT + encodeURIComponent(id);

/** 글 쓰기 화면이면 그 글의 id, 목록이면 null */
export function readRoute(hash: string) {
  if (!hash.startsWith(EDIT)) return null;
  try {
    return decodeURIComponent(hash.slice(EDIT.length));
  } catch {
    return null;
  }
}
