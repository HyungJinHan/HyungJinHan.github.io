import source from "../../blog.config.json";
// next.config.ts 도 이 파일을 읽는데 거기서는 @ 로 시작하는 주소를 모른다
import { SHARE_PATH, SHARE_SIZE } from "../lib/share-card";
import { readLinks } from "../lib/sites";
import type { Language } from "../lib/languages";
import { deployment } from "./deployment";
import type { BlogConfig } from "./schema";

const config = source as BlogConfig;
const { profile, images } = config;
const links = readLinks(profile.links);

/**
 * 화면에서 쓰는 블로그의 값. 고칠 것은 모두 맨 위 폴더의 blog.config.json 에 있고, 여기는 고치지 않는다.
 */
export const site = {
  /** 블로그 주소 */
  url: config.site.url.replace(/\/+$/, "") || deployment.url || "http://localhost:4871",
  title: config.site.title,
  description: config.site.description,
  /** 화면의 언어. 맨 앞의 것으로 만들고, 둘 이상이면 방문자가 고를 수 있다. 글은 옆에 번역 파일(글.en.md)을 둔 것만 바뀐다 */
  languages: config.site.languages as readonly Language[],
  postsPerPage: config.site.postsPerPage,

  tagline: profile.tagline,
  author: profile.name,
  job: profile.job,
  links,
  /** 글쓴이 이름에 거는 주소. GitHub 가 없으면 맨 앞의 링크 */
  authorUrl: (links.find(({ icon }) => icon === "github") ?? links.at(0))?.url,

  avatar: images.profile,
  favicons: "/assets/img/favicons",
  /** 올린 아이콘으로 favicons 를 만들었다. 이때는 SVG 가 없다 */
  hasOwnIcon: Boolean(images.icon),
  /** 주소를 메신저에 보낼 때 나오는 그림. 글은 대표 이미지가 먼저다 */
  shareImage: { path: images.share || SHARE_PATH, ...SHARE_SIZE },
  /** 글 아래에 적는 글의 라이선스 */
  license: config.license,
} as const;

/** 카테고리와 태그를 다른 언어로 볼 때의 이름 */
export const names: Record<string, Partial<Record<Language, string>>> = config.names;

/** 선택 사항. 비워 두면 화면에도 나오지 않고 바깥 사이트를 부르지도 않는다 */
export const features = config.features;

/** 블로그 주소 뒤에 폴더가 있어도 그 뒤에 잇는다 */
export const absoluteUrl = (path: string) => new URL(path.startsWith("/") ? site.url + path : path, `${site.url}/`).href;
