import { z } from "zod";

/** 블로그 여러 곳에 나오는 글쓴이의 정보. 원본은 config/profile.json 이고 글 관리에서 고친다 */
const profileSchema = z.strictObject({
  avatar: z.string(),
  name: z.string(),
  job: z.string(),
  tagline: z.string(),
  /** 적은 순서대로 버튼이 된다 */
  links: z.array(z.strictObject({ name: z.string(), url: z.string() })),
  email: z.string(),
  contactTitle: z.string(),
});

export type Profile = z.infer<typeof profileSchema>;

export const PROFILE_FILE = "src/config/profile.json";
/** 정보 화면의 본문. 글처럼 마크다운으로 자유롭게 쓴다 */
export const ABOUT_FILE = "src/config/about.md";

export function parseProfile(source: string): Profile {
  try {
    return profileSchema.parse(JSON.parse(source));
  } catch {
    // 모르는 항목을 두고 고치면 그 항목이 사라진다
    throw new Error(`정보 파일의 모양이 다릅니다. ${PROFILE_FILE} 을 확인해 주세요.`);
  }
}

/** 항목의 순서가 늘 같아서 고친 줄만 달라진다 */
export const writeProfile = (profile: Profile) => `${JSON.stringify(profileSchema.parse(profile), null, 2)}\n`;
