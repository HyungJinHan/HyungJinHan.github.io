import config from "../../blog.config.json";
import { deployment } from "./deployment";
import { template } from "./template";

/**
 * 글 관리. 로그인 서버의 주소와 Client ID 는 blog.config.json 의 admin 에 적는다. 비밀 값은 로그인 서버(login-worker)에만 두고, 이 두 값은 공개해도 된다.
 * 비워 두면 글 관리를 쓰지 않는다. 그 화면에는 로그인 대신 연결하는 방법이 나온다.
 */
export const admin = {
  loginServer: config.admin.loginServer.trim().replace(/\/+$/, ""),
  clientId: config.admin.clientId.trim(),
  /** 글을 올릴 저장소. "계정/저장소". 이 블로그의 저장소를 저절로 읽는다 */
  repo: deployment.repo,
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
  `connect-src 'self' ${admin.loginServer} https://api.github.com ${template.site}`,
  "frame-src https://www.youtube.com", // 미리보기의 동영상
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join("; ");
