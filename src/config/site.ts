/** 사이트 주소는 여기 한 곳에만 둔다. 개인 도메인을 연결할 때 url 만 바꾼다. */
export const site = {
  url: "https://hyungjinhan.github.io",
  title: "devlog.hhj",
  tagline: "🐢 토끼보다 거북이처럼",
  description: "Hyung-Jin Han's Tech Blog (for CS Study, Stack, etc...)",
  author: "Hyung-Jin Han",
  locale: "ko_KR",
  links: {
    github: "https://github.com/HyungJinHan",
    linkedin: "https://www.linkedin.com/in/hyungjinhan",
  },
  adsenseClient: "ca-pub-7686311955969765",
  googleVerification: "google-site-verification: google761ce7e3bcb1a1d4.html",
  favicons: "/assets/img/favicons",
  postsPerPage: 10,
} as const;

export const absoluteUrl = (path: string) => new URL(path, site.url).href;
