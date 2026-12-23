import { site } from "./site";

/**
 * 글 관리. 비밀 값은 로그인 서버(login-worker)에만 있고 여기 있는 것은 모두 공개해도 된다.
 * 글 관리를 쓰지 않으면 loginServer 와 clientId 를 비워 둔다. 로그인 대신 연결하는 방법이 나온다.
 */
export const admin = {
  title: `${site.title} 글 관리`,
  loginServer: "https://devlog-login.han1210-36.workers.dev" as string,
  clientId: "Iv23liUy6czZ7AbwFLPb" as string,
  repo: "HyungJinHan/HyungJinHan.github.io",
  branch: "main",
  /** main 이 바뀌면 블로그를 새로 만들어 올리는 작업 */
  deployWorkflow: "pages-deploy.yml",
} as const;

export const isConnected = admin.loginServer !== "" && admin.clientId !== "";

/**
 * 글 관리 화면이 불러오고 말을 걸 수 있는 곳. 로그인 정보를 다루므로 이 밖으로는 아무것도 보내지 못하게 한다.
 * Next.js 가 페이지에 넣는 짧은 스크립트 때문에 script-src 에 unsafe-inline 이 필요하다.
 */
export const adminPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  `connect-src 'self' ${admin.loginServer} https://api.github.com`,
  "frame-src https://www.youtube.com", // 미리보기의 동영상
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join("; ");
