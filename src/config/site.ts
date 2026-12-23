import { readLinks } from "@/lib/sites";
import profile from "./profile.json";

const links = readLinks(profile.links);

/**
 * 사이트 주소는 여기 한 곳에만 둔다. 바꿀 때는 login-worker 의 BLOG 도 같이 바꾼다.
 * 이름 · 링크처럼 정보 화면에 나오는 것은 profile.json 에 있고 글 관리에서 고친다.
 */
export const site = {
  url: "https://hyungjinhan.com",
  title: "devlog.hhj",
  tagline: profile.tagline,
  description: "프론트엔드 개발자 한형진의 개발 블로그. CS, 디자인 패턴, 알고리즘, DevOps를 공부하고 정리합니다.",
  author: profile.name,
  job: profile.job,
  locale: "ko_KR",
  links,
  /** 글쓴이 이름에 거는 주소. GitHub 가 없으면 맨 앞의 링크 */
  authorUrl: (links.find(({ icon }) => icon === "github") ?? links.at(0))?.url,
  logo: "/assets/img/H_main.png",
  avatar: profile.avatar,
  license: { name: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
  adsenseClient: "ca-pub-7686311955969765",
  googleVerification: "google-site-verification: google761ce7e3bcb1a1d4.html",
  favicons: "/assets/img/favicons",
  /** 카카오톡 등에 주소를 보낼 때 나오는 그림. 글은 대표 이미지가 먼저다 */
  shareImage: { path: "/assets/img/share.png", width: 1200, height: 630, alt: "devlog.hhj, 프론트엔드 개발자 한형진" },
  /** 댓글은 GitHub Discussions 에 글 주소로 저장된다. 바꾸면 기존 댓글과 연결이 끊긴다 */
  comments: {
    repo: "HyungJinHan/HyungJinHan.github.io",
    repoId: "R_kgDOMW21zA",
    category: "Announcements",
    categoryId: "DIC_kwDOMW21zM4Cg2cS",
  },
  postsPerPage: 10,
} as const;

export const absoluteUrl = (path: string) => new URL(path, site.url).href;
