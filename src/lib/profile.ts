import { z } from "zod";

const links = z.strictObject({ github: z.string(), linkedin: z.string(), resume: z.string(), email: z.string() });
/** icons 는 skillicons.dev 가 아는 이름. config/skills.json 에 전부 있다 */
const skills = z.strictObject({ title: z.string(), icons: z.array(z.string()) });

/** 정보 화면에 나오는 것 전부. 원본은 config/profile.json 이고 글 관리에서 고친다 */
const profileSchema = z.strictObject({
  avatar: z.string(),
  name: z.string(),
  job: z.string(),
  tagline: z.string(),
  links,
  /** 나중에 더한 항목이라 이 항목이 없는 임시 저장도 읽는다 */
  contactTitle: z.string().default("연락처 💌"),
  image: z.strictObject({ path: z.string(), alt: z.string() }).nullable(),
  /** 마크다운. 발행하기 전에 달라진 줄을 보여 줄 수 있게 한 줄씩 나누어 둔다 */
  intro: z.strictObject({ title: z.string(), content: z.array(z.string()) }),
  tech: skills,
  tools: skills,
});

export type Profile = z.infer<typeof profileSchema>;
export type ProfileSkills = Profile["tech"];

export const PROFILE_FILE = "src/config/profile.json";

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
