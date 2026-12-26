import { basePath } from "./base-path";
import { deployment } from "./deployment";

/**
 * 이 블로그의 바탕인 템플릿. 새 버전 소식과 문의하기가 여기를 본다. 내 블로그로 바꿀 때 고치지 않아도 된다.
 */
export const template = {
  name: "looks-like-code",
  repo: "HyungJinHan/looks-like-code",
  site: "https://template.hyungjinhan.com",
  /** 문의를 GitHub 에 대신 올리는 서버(contact-worker). 둘 중 하나라도 비면 GitHub 의 새 이슈 화면으로 보낸다 */
  contactServer: "https://template-contact.han1210-36.workers.dev/" as string,
  /** Cloudflare Turnstile 의 사이트 키. 공개해도 되는 값이다 */
  turnstileKey: "0x4AAAAAAG9rFSIIscQXi7W7" as string,
} as const;

/** 템플릿을 설명하는 사이트인지. 다른 저장소에서는 릴리스 노트와 문의하기 화면이 빠진다 */
export const isTemplateSite = deployment.repo.toLowerCase() === template.repo.toLowerCase();

/** 설명 사이트의 네이버 서치어드바이저 확인 값. 다른 블로그에는 나오지 않는다 */
export const templateVerification = isTemplateSite ? "f6712217c984644d5a82b1a410dfb35789a084ce" : "";

/** 설명 사이트로 가는 주소의 앞부분. 설명 사이트 자신은 자기 화면을 열어, 배포하기 전에 로컬에서도 확인할 수 있다 */
export const templateBase = isTemplateSite ? basePath : template.site;

export const templateLinks = {
  home: `${templateBase}/`,
  repo: `https://github.com/${template.repo}`,
  releases: (version?: string) => `${templateBase}/releases/${version ? `#v${version}` : ""}`,
  olderReleases: `https://github.com/${template.repo}/releases`,
  /** 해결된 것까지 */
  contacts: `https://github.com/${template.repo}/issues?q=is%3Aissue`,
  starting: `${templateBase}/posts/getting-started/`,
  updating: `${templateBase}/posts/updating/`,
  /** 내 블로그 주소와 계정을 함께 보내, 설명 글이 예시 대신 내 값을 보이게 한다 */
  connecting: `${templateBase}/posts/connecting-admin/${deployment.url && !isTemplateSite ? `?${new URLSearchParams({ blog: deployment.url, account: deployment.repo.split("/")[0] })}` : ""}`,
};
