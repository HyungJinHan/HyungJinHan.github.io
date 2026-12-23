export type LatestPost = { url: string; title: string; version: string };

/** path 는 고친 글을 보고 있던 주소. 다른 화면으로 가면 알리지 않는다 */
export type Update = { key: string; message: string; detail: string; path?: string };

type Known = {
  /** 이 화면을 받을 때 이미 있던 글 */
  urls: Set<string>;
  viewing: LatestPost | null;
  /** "나중에"를 누른 것 */
  dismissed: Set<string>;
};

/** 보고 있는 글이 고쳐졌는지를 먼저, 그다음 새 글이 있는지를 본다. 다른 글을 고친 것은 알리지 않는다 */
export function findUpdate(latest: LatestPost[], { urls, viewing, dismissed }: Known): Update | null {
  const edited = viewing && latest.find(({ url, version }) => url === viewing.url && version !== viewing.version);
  if (edited) {
    const key = edited.url + edited.version;
    if (!dismissed.has(key)) {
      return { key, message: "보고 있는 글이 수정되었습니다", detail: edited.title, path: edited.url };
    }
  }
  const added = latest.filter(({ url }) => !urls.has(url) && !dismissed.has(url));
  if (added.length === 0) return null;
  const [{ title }] = added;
  return {
    key: added.map(({ url }) => url).join("\n"),
    message: "새 글이 올라왔습니다",
    detail: added.length > 1 ? `${title} 외 ${added.length - 1}개` : title,
  };
}

/** 여러 글을 한 번에 알렸으면 그 글을 모두 기억한다 */
export const dismissedKeys = ({ key }: Update) => key.split("\n");
