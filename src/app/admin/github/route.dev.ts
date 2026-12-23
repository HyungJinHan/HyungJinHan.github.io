import { answer } from "@/lib/admin/local-repository";

// 이름에 dev 가 붙은 파일은 개발 서버에만 있다 (next.config.ts 의 pageExtensions)
async function handle(request: Request) {
  const path = new URL(request.url).searchParams.get("path") ?? "";
  const { status = 200, body } = await answer(request.method, path, request.method === "GET" ? undefined : await request.json());
  return body instanceof Uint8Array ? new Response(new Uint8Array(body), { status }) : Response.json(body ?? null, { status });
}

export { handle as GET, handle as PATCH, handle as POST };
