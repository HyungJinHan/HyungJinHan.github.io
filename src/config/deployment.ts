/**
 * 배포할 때 저절로 정해지는 값. next.config.ts 가 GitHub Pages 설정과 저장소에서 읽어 넣는다(scripts/read-deployment.ts).
 * 브라우저에서도 쓰므로 process.env 를 이 모양 그대로 적어야 한다.
 */
export const deployment = {
  /** 블로그 주소. 배포할 때만 있다 */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "",
  /** "계정/저장소" */
  repo: process.env.NEXT_PUBLIC_REPOSITORY ?? "",
} as const;
