import { parseSettings, type BlogSettings } from "@/lib/blog-settings";
import { t } from "@/lib/i18n";
import { LANGUAGES, type Language } from "@/lib/languages";
import { fileShaOf } from "./config-sha";
import { readFile } from "./github";
import { fileName } from "./photos/library";

type Comments = NonNullable<BlogSettings["comments"]>;

/** 설정 화면에서 고치는 것. 댓글과 검색 확인은 받은 코드를 붙여넣은 그대로 두었다가 올릴 때 값만 골라낸다 */
export type BlogForm = Omit<BlogSettings, "comments"> & { /** 만들어 주는 그림 대신 올린 것을 쓴다 */ hasOwnShare: boolean; hasComments: boolean; commentCode: string };

/** giscus.app 이 만드는 코드 가운데 블로그에 필요한 것 */
const COMMENT_ITEMS: Record<keyof Comments, string> = { repo: "data-repo", repoId: "data-repo-id", category: "data-category", categoryId: "data-category-id" };

const toCode = (comments: Comments) => {
  const lines = (Object.keys(COMMENT_ITEMS) as (keyof Comments)[]).map((key) => `  ${COMMENT_ITEMS[key]}="${comments[key]}"`);
  return ['<script src="https://giscus.app/client.js"', ...lines, "  async></script>"].join("\n");
};

/** 비워 둔 값은 [ENTER REPO HERE] 처럼 적혀 나온다 */
const readItem = (code: string, name: string) => {
  const value = new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)["']`).exec(code)?.[1].trim();
  return value?.startsWith("[") ? "" : value;
};

export function readComments(code: string): { comments: Comments } | { problem: string } {
  if (!code.trim()) return { problem: t("giscus.app에서 나온 코드를 붙여넣으세요.") };
  const [repo, repoId, category, categoryId] = Object.values(COMMENT_ITEMS).map((name) => readItem(code, name));
  if (repo === undefined) return { problem: t("giscus.app의 코드가 아닙니다. <script부터 </script>까지 모두 붙여넣으세요.") };
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || !repoId) return { problem: t("저장소가 비어 있습니다. giscus.app에서 저장소를 적은 뒤 코드를 다시 붙여넣으세요.") };
  if (!category || !categoryId) return { problem: t("카테고리가 비어 있습니다. giscus.app에서 카테고리를 고른 뒤 코드를 다시 붙여넣으세요.") };
  return { comments: { repo, repoId, category, categoryId } };
}

/** 태그를 통째로 붙여넣어도, 그 안의 값만 적어도 된다. 알아볼 수 없으면 null */
function readVerification(text: string, site: "google" | "naver") {
  const tag = text.trim();
  const value = tag.startsWith("<") ? (tag.includes(`${site}-site-verification`) ? readItem(tag, "content") : undefined) : tag;
  return value !== undefined && /^[\w-]*$/.test(value) && (value || !tag) ? value : null;
}

export const toForm = ({ comments, ...settings }: BlogSettings): BlogForm => ({ ...settings, hasOwnShare: settings.shareImage !== "", hasComments: comments !== null, commentCode: comments ? toCode(comments) : "" });

/** 광고가 없으면 광고 차단 안내도 켤 수 없다 */
export const hasAds = ({ adsenseClient }: Pick<BlogForm, "adsenseClient">) => adsenseClient.trim() !== "";

/** 파일에 적을 값. 잘못 적은 것은 findMistakes 가 먼저 막는다 */
export function toSettings({ hasOwnShare, shareImage, icon, hasComments, commentCode, title, description, languages, viewCounter, adsenseClient, adBlockNotice, googleVerification, naverVerification }: BlogForm): BlogSettings {
  const read = hasComments ? readComments(commentCode) : null;
  return {
    title: title.trim(),
    description: description.trim(),
    shareImage: hasOwnShare ? shareImage : "",
    icon,
    languages,
    comments: read && "comments" in read ? read.comments : null,
    viewCounter,
    adsenseClient: adsenseClient.trim(),
    adBlockNotice: hasAds({ adsenseClient }) && Boolean(adBlockNotice),
    googleVerification: readVerification(googleVerification, "google") ?? "",
    naverVerification: readVerification(naverVerification, "naver") ?? "",
  };
}

export type Field = "title" | "description" | "shareImage" | "commentCode" | "adsenseClient" | "googleVerification" | "naverVerification";

const ADSENSE = "ca-pub-";
const ADSENSE_DIGITS = 16;

function checkAdsense(client: string) {
  if (!client) return undefined;
  if (!/^ca-pub-\d*$/.test(client)) return t("ca-pub- 뒤에 숫자가 오는 번호를 적어 주세요.");
  const digits = client.length - ADSENSE.length;
  return digits === ADSENSE_DIGITS ? undefined : t("숫자가 16자리여야 합니다. 지금은 {{digits}}자리입니다.", { digits });
}

/** 고쳐야 적용할 수 있는 칸과 그 까닭 */
export function findMistakes({ title, description, hasOwnShare, shareImage, hasComments, commentCode, adsenseClient, googleVerification, naverVerification }: BlogForm): Partial<Record<Field, string>> {
  const comments = hasComments ? readComments(commentCode) : null;
  const mistakes: Record<Field, string | undefined> = {
    title: title.trim() ? undefined : t("블로그 제목을 적어 주세요."),
    description: description.trim() ? undefined : t("블로그 소개를 적어 주세요."),
    shareImage: hasOwnShare && !shareImage ? t("올릴 그림을 골라 주세요.") : undefined,
    commentCode: comments && "problem" in comments ? comments.problem : undefined,
    adsenseClient: checkAdsense(adsenseClient.trim()),
    googleVerification: readVerification(googleVerification, "google") === null ? t("구글에서 받은 태그가 아닙니다. <meta부터 />까지 그대로 붙여넣으세요.") : undefined,
    naverVerification: readVerification(naverVerification, "naver") === null ? t("네이버에서 받은 태그가 아닙니다. <meta부터 />까지 그대로 붙여넣으세요.") : undefined,
  };
  return Object.fromEntries(Object.entries(mistakes).filter(([, problem]) => problem));
}

/** 꺼 둔 댓글의 코드, 광고 없이 켜 둔 안내, 쓰지 않는 그림은 다시 켤 때 쓰려고 남겨 둔 것이라 견주지 않는다 */
const toKey = (form: BlogForm) => JSON.stringify({ ...form, commentCode: form.hasComments && form.commentCode, adBlockNotice: hasAds(form) && Boolean(form.adBlockNotice), shareImage: form.hasOwnShare && form.shareImage });
export const isSameForm = (a: BlogForm, b: BlogForm) => toKey(a) === toKey(b);

export const readForm = async (token: string, sha: string) => toForm(parseSettings(await readFile(token, fileShaOf(sha))));

export type SettingRow = { name: string; before: string; after: string };

/** 달라진 설정만, 화면에서 부르는 말로 */
export function compareSettings(before: BlogSettings, after: BlogSettings): SettingRow[] {
  const isMoved = before.comments !== null && after.comments !== null;
  const describe = ({ title, description, shareImage, icon, languages, comments, viewCounter, adsenseClient, adBlockNotice, googleVerification, naverVerification }: BlogSettings) => {
    const onOff = (isOn: boolean) => (isOn ? t("켜짐") : t("꺼짐"));
    return [
      [t("블로그 제목"), title],
      [t("블로그 소개"), description],
      [t("공유 그림"), shareImage ? fileName(shareImage) : t("자동으로 만들기")],
      [t("파비콘"), icon ? fileName(icon) : t("처음 아이콘")],
      [t("화면 언어"), languages.map((language) => LANGUAGES[language].name).join(", ")],
      // 켜 둔 채 저장소나 카테고리만 바꿨을 때는 어디로 바뀌는지 보인다
      [t("댓글"), comments && isMoved ? `${comments.repo} · ${comments.category} (${comments.categoryId})` : onOff(comments !== null)],
      [t("조회수"), onOff(viewCounter)],
      [t("구글 애드센스 번호"), adsenseClient || t("없음")],
      [t("광고 차단 안내"), onOff(adBlockNotice)],
      [t("구글 검색 확인"), googleVerification || t("없음")],
      [t("네이버 검색 확인"), naverVerification || t("없음")],
    ];
  };
  const next = describe(after);
  return describe(before).flatMap(([name, value], index) => (value === next[index][1] ? [] : [{ name, before: value, after: next[index][1] }]));
}

/** 커밋에 적을 말. 켜기만 했거나 끄기만 했으면 그렇게 적는다 */
export function describeSettings(before: BlogSettings, after: BlogSettings) {
  const screens: Record<Language, string> = { ko: t("한국어 화면"), en: t("영어 화면"), ja: t("일본어 화면") };
  const items: [name: string, was: unknown, is: unknown][] = [
    ...(Object.keys(screens) as Language[]).map((language): [string, unknown, unknown] => [screens[language], before.languages.includes(language), after.languages.includes(language)]),
    // 고른 언어는 같고 차례만 바꿨다
    ...(before.languages.length === after.languages.length ? [[t("화면 언어"), before.languages, after.languages] as [string, unknown, unknown]] : []),
    [t("댓글"), before.comments, after.comments],
    [t("조회수"), before.viewCounter, after.viewCounter],
    [t("광고"), before.adsenseClient, after.adsenseClient],
    [t("광고 차단 안내"), before.adBlockNotice, after.adBlockNotice],
    [t("구글 검색 확인"), before.googleVerification, after.googleVerification],
    [t("네이버 검색 확인"), before.naverVerification, after.naverVerification],
    // 켜고 끄는 것이 아니라 바꾸기만 하는 것
    [t("블로그 제목"), before.title, after.title],
    [t("블로그 소개"), before.description, after.description],
    [t("공유 그림"), before.shareImage || "auto", after.shareImage || "auto"],
    [t("파비콘"), before.icon || "first", after.icon || "first"],
  ];
  const changed = items.filter(([, was, is]) => JSON.stringify(was) !== JSON.stringify(is));
  if (!changed.length) return t("feat: 블로그 설정 바꾸기");
  const names = changed.map(([name]) => name).join(", ");
  if (changed.every(([, was]) => !was)) return t("feat: {{names}} 켜기", { names });
  return changed.every(([, , is]) => !is) ? t("feat: {{names}} 끄기", { names }) : t("feat: {{names}} 바꾸기", { names });
}
