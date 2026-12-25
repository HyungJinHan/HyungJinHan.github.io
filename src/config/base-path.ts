/**
 * 블로그가 "아이디.github.io/blog" 처럼 주소 뒤의 폴더에 있으면 "/blog", 아니면 빈 글자. scripts/read-deployment.ts 가 정한다.
 * Link 와 router 는 Next.js 가 붙여 준다. 직접 적는 주소(img, a, fetch)에만 쓴다.
 */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** 블로그 안의 주소 앞에 폴더를 붙인다. 바깥 주소는 그대로 둔다 */
export const withBase = (path: string, base = basePath) => (/^\/(?!\/)/.test(path) ? base + path : path);

/** 브라우저 주소에서 폴더를 뗀다 */
export const withoutBase = (path: string, base = basePath) => (path === base ? "/" : path.startsWith(`${base}/`) ? path.slice(base.length) : path);

/** 글 HTML 안의 주소에 폴더를 붙인다. 코드 상자 안의 따옴표는 &quot; 로 적혀 있어 바뀌지 않는다 */
export const withBaseInHtml = (html: string, base = basePath) =>
  base ? html.replace(/<[a-z][^<>]*>/gi, (tag) => tag.replace(/(\s(?:href|src|poster)=")(?=\/(?!\/))/g, `$1${base}`)) : html;

/** 아이디.github.io 아래의 블로그들은 브라우저 저장소를 함께 쓴다. 다른 블로그의 로그인이나 쓰던 글과 섞이지 않게 이름을 나눈다 */
export const storageName = (name: string) => basePath + name;
