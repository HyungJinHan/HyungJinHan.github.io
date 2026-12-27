import { z } from "@/lib/zod";
import { configSchema } from "@/config/schema";
import { parseConfig, writeConfig } from "./config";

/** 블로그 여러 곳에 나오는 글쓴이의 정보. 원본은 blog.config.json 이고 글 관리의 «정보»에서 고친다 */
export const profileSchema = z.strictObject({ avatar: configSchema.shape.images.shape.profile, ...configSchema.shape.profile.shape });

export type Profile = z.infer<typeof profileSchema>;

export function parseProfile(source: string): Profile {
  const { profile, images } = parseConfig(source);
  return { avatar: images.profile, ...profile };
}

/** 설정 파일에서 정보에 드는 것만 바꾼다 */
export const writeProfile = (source: string, { avatar, ...profile }: Profile) => writeConfig(source, { profile, images: { profile: avatar } });
