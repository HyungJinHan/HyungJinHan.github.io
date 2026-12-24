/** GitHub Pages 가 알려 준 주소를 다듬는다. Enforce HTTPS 를 켜기 전에는 http 로 알려 준다 */
export function toSiteUrl(pagesUrl: string) {
  if (!pagesUrl) return "";
  return `https://${new URL(pagesUrl).host}${toBasePath(pagesUrl)}`;
}

/** 주소 뒤에 붙은 폴더. https://me.github.io/blog/ → /blog */
export const toBasePath = (url: string) => (URL.canParse(url) ? new URL(url).pathname.replace(/\/+$/, "") : "");

/** git 의 원격 주소에서 "계정/저장소"만 꺼낸다. 주소에 토큰이 들어 있어도 남기지 않는다 */
export const toRepository = (remote: string) => /([^/:@\s]+\/[^/:@\s]+?)(?:\.git)?\/?\s*$/.exec(remote)?.[1] ?? "";
