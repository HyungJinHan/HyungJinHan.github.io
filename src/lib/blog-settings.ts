import type { BlogConfig } from "@/config/schema";
import { parseConfig, writeConfig } from "./config";

/** 블로그 설정. 원본은 blog.config.json 이고 글 관리의 «블로그 설정»에서 고친다 */
export type BlogSettings = Pick<BlogConfig["site"], "title" | "description" | "languages"> & { shareImage: string; icon: string } & Required<BlogConfig["features"]>;

export function parseSettings(source: string): BlogSettings {
  const { site, images, features } = parseConfig(source);
  const { title, description, languages } = site;
  return { title, description, shareImage: images.share, icon: images.icon, languages, ...features, adBlockNotice: features.adBlockNotice ?? false };
}

/** 설정 파일에서 블로그 설정에 드는 것만 바꾼다 */
export const writeSettings = (source: string, { title, description, languages, shareImage, icon, ...features }: BlogSettings) =>
  writeConfig(source, { site: { title, description, languages }, images: { share: shareImage, icon }, features });
