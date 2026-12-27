import { withBase, withoutBase } from "@/config/base-path";
import { t } from "@/lib/i18n";
import { slugify } from "@/lib/posts/slug";
import { parseFileName } from "@/lib/posts/file-name";
import type { Profile } from "@/lib/profile";
import { isWebAddress } from "@/lib/sites";
import { toSource } from "./about";
import { findMistakes } from "./blog-form";
import type { PostDocument } from "./document";
import { isStarter } from "./drafts";
import type { RepoFile } from "./github";
import type { Plan } from "./plan";
import type { ManagedPost } from "./posts";
import { renderPreview, type PreviewSource } from "./preview";

const SLUG = /^[\p{L}\p{N}][\p{L}\p{N}_-]*$/u;

/** 옛 글의 주소에는 괄호 같은 기호도 있고, 비공개 글과 겹치는 것도 있다. 이미 정해진 주소는 둘 다 공개할 때만 막는다 */
function checkInfo({ title, description, slug, categories, tags, published }: PostDocument, file: string | undefined, posts: ManagedPost[]) {
  const problems: string[] = [];
  if (!title) problems.push(t("제목을 적어 주세요."));
  if (!slug) problems.push(t("주소를 적어 주세요."));
  const isKept = slug === (file && parseFileName(file)?.slug);
  if (slug && !isKept && !SLUG.test(slug)) problems.push(t("주소에는 글자, 숫자, -, _ 만 쓸 수 있습니다."));
  const twins = posts.filter((post) => post.file !== file && parseFileName(post.file)?.slug.toLowerCase() === slug.toLowerCase());
  const twin = twins.find((post) => !isKept || (published && post.status === "published"));
  if (twin) problems.push(t("«{{title}}» 글이 같은 주소를 쓰고 있습니다.", { title: twin.title }));
  const names = categories.length ? categories : published ? [""] : [];
  if (names.some((name) => !slugify(name))) problems.push(t("카테고리를 적어 주세요. 큰 카테고리부터 채웁니다."));
  if (tags.some((tag) => !slugify(tag))) problems.push(t("기호로만 된 태그는 쓸 수 없습니다."));
  if (published && !description) problems.push(t("설명을 적어 주세요."));
  return problems;
}

const decode = (text: string) => {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
};

/** 블로그를 만들 때 하는 검사를 미리 한다. 없는 파일이나 글을 가리키면 블로그를 새로 만들지 못한다 */
async function checkAddresses(html: string, pageUrl: string, paths: Set<string>, slugs: Set<string>) {
  const nodes = new DOMParser().parseFromString(html, "text/html").querySelectorAll("[href], [src]");
  const addresses = new Set([...nodes].map((node) => node.getAttribute("src") ?? node.getAttribute("href")!));
  const broken = await Promise.all(
    [...addresses].map(async (address) => {
      if (/^(#|blob:|data:)/.test(address)) return [];
      const base = location.origin + pageUrl;
      if (!URL.canParse(address, base)) return [address];
      const url = new URL(address, base);
      // 바깥 주소와, 앞에 블로그 주소까지 적은 링크는 블로그를 만들 때도 보지 않는다
      if (url.origin !== location.origin) return [];
      // 앞에 블로그 주소까지 적은 링크에는 폴더가 붙어 있고, / 로 시작하는 링크에는 없다
      const isFull = /^(https?:)?\/\//i.test(address);
      const path = decode(isFull ? withoutBase(url.pathname) : url.pathname).replace(/\/{2,}/g, "/");
      if (path.startsWith("/assets/")) return paths.has(path) ? [] : [address];
      const post = /^\/posts\/([^/]+)\/?$/.exec(path)?.[1];
      if (post) return slugs.has(post) ? [] : [address];
      const response = await fetch(isFull ? url : withBase(url.pathname), { method: "HEAD" }).catch(() => null);
      return response?.status === 404 ? [address] : [];
    }),
  );
  return broken.flat();
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** 이름과 직업, 한 줄 소개는 블로그 여러 곳에 나와 비울 수 없다 */
function checkProfile({ name, job, tagline, links, email }: Profile) {
  const problems = [];
  if (!name) problems.push(t("이름을 적어 주세요."));
  if (!job) problems.push(t("직업을 적어 주세요."));
  if (!tagline) problems.push(t("한 줄 소개를 적어 주세요."));
  links.forEach(({ name, url }, index) => {
    if (!isWebAddress(url)) problems.push(name ? t("«{{name}}» 링크의 주소를 https:// 부터 적어 주세요.", { name }) : t("{{number}}번째 링크의 주소를 https:// 부터 적어 주세요.", { number: index + 1 }));
  });
  if (email && !EMAIL.test(email)) problems.push(t("이메일 주소를 확인해 주세요."));
  return problems;
}

/** 이대로 올리면 안 되는 까닭. 비공개 글은 블로그에 만들지 않으므로 글 정보만 본다 */
export async function findProblems({ post, shown, about, blog, photos }: Plan, original: ManagedPost | undefined, files: RepoFile[], posts: ManagedPost[]) {
  const paths = new Set([...files.map(({ path }) => `/${path}`), ...photos.map(({ path }) => path)]);
  const slugs = new Set(posts.filter(({ status }) => status === "published").map(({ file }) => parseFileName(file)!.slug));
  const findBroken = async (document: PreviewSource, pageUrl: string, picture?: string) => {
    const html = await renderPreview(document).catch((error: Error) => error);
    if (html instanceof Error) return [t("본문에 잘못 쓴 문법이 있습니다. {{message}}", { message: html.message })];
    const broken = await checkAddresses(html, pageUrl, paths, slugs);
    if (picture?.startsWith("/") && !paths.has(picture) && !paths.has(decode(picture).replace(/\/{2,}/g, "/"))) broken.unshift(picture);
    return broken.map((address) => t("없는 사진이나 글을 가리킵니다: {{address}}", { address: decode(address) }));
  };
  if (blog) return Object.values(findMistakes(blog));
  if (about) {
    const problems = checkProfile(about);
    return problems.length ? problems : findBroken(toSource(about), "/about/", about.avatar);
  }
  if (shown) {
    const broken = await Promise.all(
      shown.map(async ({ file, title, document }) => (await findBroken(document, `/posts/${encodeURIComponent(parseFileName(file)!.slug)}/`, document.image?.path)).map((problem) => `«${title}» ${problem}`)),
    );
    return broken.flat();
  }
  if (!post) return [];
  const { document } = post;
  if (isStarter(post.file)) return document.title ? [] : [t("틀 이름을 적어 주세요.")];
  const problems = checkInfo(document, original?.file, posts);
  if (!document.published || problems.length) return problems;
  slugs.add(document.slug);
  return findBroken(document, `/posts/${encodeURIComponent(document.slug)}/`, document.image?.path);
}

/** 글들이 블로그에서 사라지면 열리지 않게 되는 링크가 있는 글 */
export function findLinking(files: string[], posts: ManagedPost[]) {
  const slugs = files.flatMap((file) => parseFileName(file)?.slug ?? []);
  return posts.filter((post) => !files.includes(post.file) && post.status === "published" && slugs.some((slug) => post.links.includes(slug)));
}
