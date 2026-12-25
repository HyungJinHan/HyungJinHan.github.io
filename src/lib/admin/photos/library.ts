import { copyPath } from "@/config/images";
import { t } from "@/lib/i18n";
import { ABOUT_ID } from "../drafts";
import { listFiles } from "../github";

/** assets/img 바로 아래의 파일과 favicons 폴더는 블로그의 기본 그림과 아이콘이다 */
const PHOTO = /^assets\/img\/(?!favicons)[^/]+\/.+\.(png|jpe?g|webp|gif|svg)$/i;

/** 저장소에 있는 사진의 주소 전부 */
export const listPhotos = async (token: string) =>
  (await listFiles(token)).map(({ path }) => path).filter((path) => PHOTO.test(path)).map((path) => `/${path}`);

export const fileName = (path: string) => path.slice(path.lastIndexOf("/") + 1);

/** 목록에는 가벼운 사본을 쓴다. 사본이 없는 사진도 있다 */
export const thumbnailPath = (path: string) => (/\.(png|jpe?g)$/i.test(path) ? copyPath(path, 480) : path);

const clean = (slug: string) => slug.normalize("NFC").replace(/[^\p{L}\p{N}_]+/gu, "-").replace(/^-+|-+$/g, "");

/** 정보 화면에 넣는 사진 */
export const ABOUT_PREFIX = "/assets/img/about/about-";

/** 블로그 설정에서 올리는 그림 */
export const SHARE_PREFIX = "/assets/img/blog/share-";
export const ICON_PREFIX = "/assets/img/blog/icon-";

/** 새 사진이 들어갈 자리의 앞부분. 주소를 아직 정하지 않은 글은 글마다 다른 이름을 쓴다 */
export function photoPrefix(slug: string, id: string) {
  if (id === ABOUT_ID) return ABOUT_PREFIX;
  const name = clean(slug) || clean(id).slice(0, 12);
  return `/assets/img/posts/${name}/${name}-`;
}

/** 이미 쓴 번호 다음부터 붙인다. 지운 사진의 번호를 다시 쓰면 브라우저에 남은 옛 사진이 보일 수 있다 */
export function nextNumber(prefix: string, paths: Iterable<string>) {
  const numbers = [...paths].filter((path) => path.startsWith(prefix)).map((path) => parseInt(path.slice(prefix.length)) || 0);
  return Math.max(0, ...numbers) + 1;
}

export type PhotoGroup = { label: string; paths: string[] };

/** 지금 글에서 쓰는 사진을 앞에 둔다 */
export function groupPhotos(paths: string[], used: string, query: string): PhotoGroup[] {
  const words = query.normalize("NFC").toLowerCase().split(/\s+/).filter(Boolean);
  const found = paths.filter((path) => words.every((word) => path.normalize("NFC").toLowerCase().includes(word)));
  const mine = found.filter((path) => used.includes(path));
  const own = new Set(mine);
  return [
    { label: t("이 글의 사진"), paths: mine },
    { label: t("다른 글의 사진"), paths: found.filter((path) => !own.has(path)) },
  ].filter((group) => group.paths.length > 0);
}
