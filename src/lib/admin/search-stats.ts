import { absoluteUrl, features, site } from "@/config/site";

/**
 * 서치 콘솔에 등록한 이름. 도메인으로 등록한 것과 주소로 등록한 것은 이름이 다르고, 다른 이름으로 열면 권한이 없다고 나온다.
 * 확인 값을 적었으면 주소로 등록한 것이다. 내 도메인이 아닌 github.io 는 도메인으로 등록할 수 없다.
 */
export function searchProperty(url: string, verification = "") {
  const { hostname } = new URL(url);
  const isDomain = !verification && hostname.includes(".") && !hostname.endsWith(".github.io");
  return isDomain ? `sc-domain:${hostname.replace(/^www\./, "")}` : `${url}/`;
}

/** 구글 서치 콘솔의 실적. path 를 주면 그 글만 걸러서 연다 */
export function googleStats(path?: string) {
  const query = new URLSearchParams({ resource_id: searchProperty(site.url, features.googleVerification) });
  if (path) query.set("page", `!${absoluteUrl(path)}`);
  return `https://search.google.com/search-console/performance/search-analytics?${query}`;
}

/** 네이버 서치어드바이저. 글 하나만 골라 여는 주소를 찾지 못해 첫 화면을 연다 */
export const NAVER_STATS = "https://searchadvisor.naver.com/console/board";
