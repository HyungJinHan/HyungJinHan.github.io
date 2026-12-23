import { ABOUT_FILE, parseProfile, PROFILE_FILE, type Profile } from "@/lib/profile";
import { readFile, type RepoFile } from "./github";
import type { PreviewSource } from "./preview";

/** 정보 화면에서 고치는 것 전부. 글쓴이의 정보와 본문은 파일이 다르지만 한 번에 고치고 한 번에 올린다 */
export type AboutDocument = Profile & { body: string };

const FILES = [PROFILE_FILE, ABOUT_FILE];

/** 두 파일의 지문을 이은 것. 하나라도 없으면 없다 */
export function findAboutSha(files: RepoFile[]) {
  const shas = FILES.map((path) => files.find((file) => file.path === path)?.sha);
  return shas.includes(undefined) ? undefined : shas.join(" ");
}

export const toAboutFiles = (aboutSha: string): RepoFile[] => aboutSha.split(" ").map((sha, index) => ({ path: FILES[index], sha }));

export async function readAbout(token: string, aboutSha: string): Promise<AboutDocument> {
  const [profile, body] = await Promise.all(toAboutFiles(aboutSha).map(({ sha }) => readFile(token, sha)));
  return { ...parseProfile(profile), body };
}

/** 블로그의 정보 화면과 같게 그린다 */
export const toSource = ({ body }: AboutDocument): PreviewSource => ({ body, imagePath: "", math: true, mermaid: true, isAbout: true });
