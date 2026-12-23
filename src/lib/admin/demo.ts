/**
 * 로컬(npm run dev)에서는 로그인하지 않고 글 관리를 써 본다. 글은 내 컴퓨터의 파일을 읽고, 발행해도 저장하지 않는다.
 * 배포할 때는 늘 거짓이라 체험하는 코드가 빠진다.
 */
export const isDemo = process.env.NODE_ENV === "development";

/** GitHub 대신 답하는 곳 (app/admin/github/route.dev.ts) */
export const demoUrl = (path: string) => `/admin/github/?path=${encodeURIComponent(path)}`;
