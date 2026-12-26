import type { BlogConfig } from "./schema";

/** 시험에 쓰는 설정. 주인이 고치는 blog.config.json 에 기대지 않게 따로 둔다 */
export const SAMPLE: BlogConfig = {
  $schema: "./src/config/schema.json",
  site: { title: "블로그", description: "소개", url: "", languages: ["ko"], postsPerPage: 10 },
  profile: { name: "이름", job: "직업", tagline: "한 줄", email: "", contactTitle: "연락처", links: [{ name: "블로그", url: "https://example.com" }] },
  images: { profile: "/assets/img/profile.png", icon: "", share: "" },
  features: { comments: null, viewCounter: false, adsenseClient: "", adBlockNotice: false, googleVerification: "", naverVerification: "" },
  admin: { loginServer: "", clientId: "" },
  license: { name: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
  names: { 문법: { en: "syntax" } },
};

export const SAMPLE_SOURCE = `${JSON.stringify(SAMPLE, null, 2)}\n`;
