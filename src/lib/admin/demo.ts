/**
 * 로그인하지 않고 글 관리를 써 본다. 올려도 저장하지 않는다. 값은 next.config.ts 가 정한다.
 * local 은 npm run dev 이고 내 컴퓨터의 파일을 읽는다. site 는 템플릿을 설명하는 사이트이고 브라우저가 답한다.
 * 이 템플릿으로 만든 블로그를 배포할 때는 비어 있어 체험하는 코드가 쓰이지 않는다.
 */
export const isDemo = process.env.NEXT_PUBLIC_DEMO === "local" || process.env.NEXT_PUBLIC_DEMO === "site";
export const isSiteDemo = process.env.NEXT_PUBLIC_DEMO === "site";

type Request = { method?: string; body?: unknown };

/** GitHub 대신 답한다. 배포하는 파일에 체험용 코드가 들어가지 않게 조건을 여기에 바로 적는다 */
export async function askDemo(path: string, { method = "GET", body }: Request): Promise<Response> {
  if (process.env.NEXT_PUBLIC_DEMO === "site") return (await import("./site-repository")).answerInBrowser(method, path, body);
  // app/admin/github/route.dev.ts
  return fetch(`/admin/github/?path=${encodeURIComponent(path)}`, { method, cache: "no-store", body: body === undefined ? undefined : JSON.stringify(body) });
}
