import type { IconName } from "@/components/icons";
import { isCurrent, navigation } from "@/config/navigation";
import type { ExplorerFolder, ExplorerPost } from "./explorer-tree";
import { categoryPath } from "./paths";
import { slugify } from "./slug";

const decode = (path: string) => {
  try {
    return decodeURI(path);
  } catch {
    return path;
  }
};

/** 한글 주소는 화면에 따라 %EA… 로도 온다 */
export const samePath = (a: string, b: string) => trimSlash(decode(a)) === trimSlash(decode(b));

const trimSlash = (path: string) => path.replace(/\/$/, "");

export const lastSegment = (path: string) => trimSlash(decode(path)).split("/").at(-1) ?? "";

export function findPost(folders: ExplorerFolder[], pathname: string): { post: ExplorerPost; path: string[] } | null {
  for (const folder of folders) {
    const post = folder.posts.find(({ url }) => samePath(url, pathname));
    if (post) return { post, path: [folder.name] };
    const inner = findPost(folder.folders, pathname);
    if (inner) return { post: inner.post, path: [folder.name, ...inner.path] };
  }
  return null;
}

type PageInfo = {
  kind: "home" | "post" | "detail" | "section";
  icon: IconName | "markdown";
  title: string;
  crumbs: { label: string; href?: string }[];
};

/** 화면이 아직 없거나 그리다 멈췄을 때, 주소만 보고 탭과 위치 표시를 채운다 */
export function describePage(pathname: string, folders: ExplorerFolder[]): PageInfo {
  if (pathname.startsWith("/posts/")) {
    const found = findPost(folders, pathname);
    const title = found?.post.title ?? lastSegment(pathname);
    const categories = found?.path ?? [];
    return {
      kind: "post",
      icon: "markdown",
      title,
      crumbs: [...categories.map((label) => ({ label, href: categoryPath(label) })), { label: title }],
    };
  }
  const section = navigation.find(({ href }) => isCurrent(href, pathname)) ?? navigation[0];
  if (section.icon === "home") return { kind: "home", icon: "home", title: section.label, crumbs: [{ label: section.label }] };
  if (samePath(section.href, pathname)) {
    return {
      kind: section.icon === "info" ? "detail" : "section",
      icon: section.icon,
      title: section.label,
      crumbs: [{ label: section.label }],
    };
  }
  const slug = lastSegment(pathname);
  const isTag = section.icon === "tag";
  const title = (!isTag && findFolderName(folders, slug)) || slug;
  return {
    kind: "detail",
    icon: isTag ? "tag" : "folder",
    title,
    crumbs: [{ label: section.label, href: section.href }, { label: title }],
  };
}

function findFolderName(folders: ExplorerFolder[], slug: string): string | undefined {
  for (const { name, folders: inner } of folders) {
    const found = slugify(name) === slug ? name : findFolderName(inner, slug);
    if (found) return found;
  }
}
