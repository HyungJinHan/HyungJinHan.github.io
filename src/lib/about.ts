import "server-only";

import { readFileSync } from "node:fs";
import { expandLiquid } from "./markdown/liquid";
import { renderPage, renderPicture } from "./markdown";
import { parseProfile, PROFILE_FILE } from "./profile";

const getProfile = () => parseProfile(readFileSync(PROFILE_FILE, "utf8"));

export function getOwner() {
  const { name, job, tagline } = getProfile();
  return { name, job, tagline };
}

/** 정보 화면에 나올 것. 그림과 소개 글은 HTML 로 바꾸어 준다 */
export function getAbout() {
  const profile = getProfile();
  return {
    profile,
    cover: profile.image && renderPicture(profile.image),
    intro: renderPage(expandLiquid(profile.intro.content.join("\n"), "", PROFILE_FILE)),
  };
}
