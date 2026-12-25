import "server-only";

import { readFileSync } from "node:fs";
import { renderAbout } from "./markdown";
import { ABOUT_FILE, CONFIG_FILE } from "@/config/schema";
import { parseProfile } from "./profile";

const getProfile = () => parseProfile(readFileSync(CONFIG_FILE, "utf8"));

export function getOwner() {
  const { name, job, tagline } = getProfile();
  return { name, job, tagline };
}

/** 정보 화면에 나올 것. 본문은 HTML 로 바꾸어 준다 */
export const getAbout = () => ({ profile: getProfile(), html: renderAbout(readFileSync(ABOUT_FILE, "utf8")) });
