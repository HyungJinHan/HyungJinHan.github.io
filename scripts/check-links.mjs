// 만들어진 사이트(out)에서 없는 파일을 가리키는 주소를 찾는다. 하나라도 있으면 실패한다. 바깥 사이트 주소는 보지 않는다.
import { globSync, readFileSync, statSync } from "node:fs";
import { parse } from "parse5";

// 블로그 주소 뒤에 폴더가 있으면 그 폴더 안의 주소만 out 에 있다
const { basePath } = JSON.parse(readFileSync(".next/routes-manifest.json", "utf8"));

const isFile = (path) => statSync(path, { throwIfNoEntry: false })?.isFile() ?? false;

/** 주소가 가리키는 파일이 있는지. 사이트 안 주소가 아니면 null */
function exists(address, page) {
  const base = `http://site${basePath}/${page.slice("out/".length).split("/").map(encodeURIComponent).join("/")}`;
  const url = URL.parse(address, base);
  if (!url) return false;
  if (url.origin !== "http://site") return null;
  if (!`${url.pathname}/`.startsWith(`${basePath}/`)) return false;
  const path = `out${decodeURIComponent(url.pathname.slice(basePath.length))}`;
  return isFile(path) || isFile(`${path.replace(/\/$/, "")}/index.html`);
}

function* addresses(node) {
  for (const { name, value } of node.attrs ?? []) {
    if (name === "href" || name === "src") yield value;
    if (name === "srcset") yield* value.split(", ").map((source) => source.split(" ")[0]);
  }
  for (const child of node.childNodes ?? []) yield* addresses(child);
}

let checked = 0;
const broken = new Set();
for (const page of globSync("out/**/*.html")) {
  for (const address of new Set(addresses(parse(readFileSync(page, "utf8"))))) {
    const found = exists(address, page);
    if (found !== null) checked++;
    if (found === false) broken.add(`${page}: ${address}`);
  }
}

for (const line of broken) console.error(line);
console.log(`주소 ${checked}개 확인, 깨진 주소 ${broken.size}개`);
if (broken.size) process.exitCode = 1;
