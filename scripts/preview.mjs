// 빌드한 결과(out)를 GitHub Pages 처럼 보여 준다. npm run preview 가 빌드한 다음에 부른다.
import { readFileSync } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, resolve, sep } from "node:path";

const PORT = 4872; // npm run dev 와 다른 번호를 써서 함께 켜도 섞이지 않는다
const ROOT = resolve("out");
// 블로그 주소 뒤에 폴더가 있으면 여기서도 그 폴더에서 연다
const { basePath } = JSON.parse(readFileSync(".next/routes-manifest.json", "utf8"));
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

const find = (path) => stat(path).catch(() => null);

const server = createServer(async (request, response) => {
  const send = async (status, file) => {
    const body = await readFile(file);
    response.writeHead(status, { "Content-Type": TYPES[extname(file).toLowerCase()] ?? "application/octet-stream", "Cache-Control": "no-store" });
    response.end(request.method === "HEAD" ? undefined : body);
  };
  try {
    const { pathname, search } = new URL(request.url, "http://localhost");
    if (!`${pathname}/`.startsWith(`${basePath}/`)) return await send(404, join(ROOT, "404.html"));
    const path = join(ROOT, decodeURIComponent(pathname.slice(basePath.length)));
    if (path !== ROOT && !path.startsWith(ROOT + sep)) return await send(404, join(ROOT, "404.html"));
    if ((await find(path))?.isFile()) return await send(200, path);
    const index = join(path, "index.html");
    if (!(await find(index))) return await send(404, join(ROOT, "404.html"));
    if (pathname.endsWith("/")) return await send(200, index);
    response.writeHead(301, { Location: `${pathname}/${search}` }).end();
  } catch {
    response.writeHead(400).end();
  }
});

server.on("error", (error) => {
  console.error(error.code === "EADDRINUSE" ? `포트 ${PORT}를 다른 프로그램이 쓰고 있습니다. 먼저 켜 둔 npm run preview 를 끄고 다시 실행하세요.` : error.message);
  process.exit(1);
});
server.listen(PORT, "localhost", () => console.log(`\n  http://localhost:${PORT}${basePath} 에서 봅니다. 끝내려면 Ctrl+C\n`));
