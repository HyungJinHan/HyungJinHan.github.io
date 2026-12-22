/** 사이트 주소는 여기 한 곳에만 둔다. 개인 도메인을 연결할 때 url 만 바꾼다. */
export const site = {
  url: "https://hyungjinhan.github.io",
  title: "devlog.hhj",
  tagline: "🐢 토끼보다 거북이처럼",
  description: "Hyung-Jin Han's Tech Blog (for CS Study, Stack, etc...)",
  author: "Hyung-Jin Han",
  job: "프론트엔드 개발자",
  locale: "ko_KR",
  links: {
    github: "https://github.com/HyungJinHan",
    linkedin: "https://www.linkedin.com/in/hyungjinhan",
    homepage: "https://han-hyungjin.notion.site/About-Me-90215f2a91c783e98744014ec34da3b5",
  },
  logo: "/assets/img/H_main.png",
  avatar: "/assets/img/profile.png",
  license: { name: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
  adsenseClient: "ca-pub-7686311955969765",
  googleVerification: "google-site-verification: google761ce7e3bcb1a1d4.html",
  favicons: "/assets/img/favicons",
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
