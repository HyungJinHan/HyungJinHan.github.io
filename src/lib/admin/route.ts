const EDIT = "#/edit/";
const CHANGES = "#/changes/";
const COMMIT = "#/commit/";
export const ABOUT_PATH = "#/about";
export const BLOG_PATH = "#/blog";
export const CONNECT_PATH = "#/connect";
/** 템플릿을 만든 사람에게 묻는 화면과 올라온 문의 목록 */
export const CONTACT_PATH = "#/contact";
export const CONTACT_LIST_PATH = "#/contact/list";
/** 템플릿의 새 버전을 가져오는 화면 */
export const UPDATE_PATH = "#/update";

/** 템플릿의 릴리스 노트. 버전을 정하지 않으면 가장 새것을 보인다 */
export const RELEASES_PATH = "#/releases";
export const releasePath = (version: string) => `${RELEASES_PATH}/${version}`;

/** 글 쓰기 화면을 열면서 바로 갈 곳 */
const PARTS = ["cover", "tags", "photo"] as const;
export type EditPart = (typeof PARTS)[number];

export type Route =
  | { screen: "update"; /** 체험할 때 볼 경우 */ sample?: string }
  | { screen: "contact"; isList: boolean }
  | { screen: "releases"; version?: string }
  | { screen: "list" } | { screen: "about" } | { screen: "blog" } | { screen: "connect" } | { screen: "edit"; id: string; part?: EditPart; /** 열면서 본문에서 찾을 말 */ find?: string; /** 새 글에 채워 넣을 틀 */ from?: string } | { screen: "changes"; id: string } | { screen: "commit"; sha: string };

/** 화면은 주소의 # 뒤로 정한다. 정적 사이트라 글마다 주소를 따로 만들 수 없다 */
export const LIST_PATH = "#/";
export const editPath = (id: string, part?: EditPart) => EDIT + encodeURIComponent(id) + (part ? `/${part}` : "");
/** 본문에서 찾은 자리부터 연다 */
export const findPath = (id: string, word: string) => `${editPath(id)}/find/${encodeURIComponent(word)}`;
/** 틀의 내용을 채운 채로 새 글을 연다 */
export const startPath = (id: string, starter: string) => `${editPath(id)}/from/${encodeURIComponent(starter)}`;
/** 글을 정하지 않으면 바뀐 글 가운데 첫 번째를 보인다 */
export const changesPath = (id = "") => CHANGES + encodeURIComponent(id);

/** 커밋 하나에서 바뀐 내용 */
export const commitPath = (sha: string) => COMMIT + sha;

export function readRoute(hash: string): Route {
  if (hash === ABOUT_PATH) return { screen: "about" };
  if (hash === BLOG_PATH) return { screen: "blog" };
  if (hash === CONNECT_PATH) return { screen: "connect" };
  if (hash === CONTACT_PATH || hash === CONTACT_LIST_PATH) return { screen: "contact", isList: hash === CONTACT_LIST_PATH };
  if (hash === UPDATE_PATH || hash.startsWith(`${UPDATE_PATH}/`)) return { screen: "update", sample: hash.slice(UPDATE_PATH.length + 1) || undefined };
  if (hash === RELEASES_PATH || hash.startsWith(`${RELEASES_PATH}/`)) return { screen: "releases", version: hash.slice(RELEASES_PATH.length + 1) || undefined };
  if (hash.startsWith(COMMIT)) return { screen: "commit", sha: hash.slice(COMMIT.length) };
  try {
    if (hash.startsWith(EDIT)) {
      const [id, part, word] = hash.slice(EDIT.length).split("/");
      const detail = word && decodeURIComponent(word);
      return { screen: "edit", id: decodeURIComponent(id), part: PARTS.find((name) => name === part), find: part === "find" ? detail : undefined, from: part === "from" ? detail : undefined };
    }
    if (hash.startsWith(CHANGES)) return { screen: "changes", id: decodeURIComponent(hash.slice(CHANGES.length)) };
  } catch {
    // 잘못 적은 주소면 목록을 보인다
  }
  return { screen: "list" };
}
