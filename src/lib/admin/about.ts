import { ABOUT_FILE, CONFIG_FILE } from "@/config/schema";
import { parseProfile, type Profile } from "@/lib/profile";
import { configSha, fileShaOf } from "./config-sha";
import { readFile, type RepoFile } from "./github";
import type { PreviewSource } from "./preview";

/** 정보 화면에서 고치는 것 전부. 글쓴이의 정보와 본문은 파일이 다르지만 한 번에 고치고 한 번에 올린다 */
export type AboutDocument = Profile & { body: string };

const FILES = [CONFIG_FILE, ABOUT_FILE];

/** 설정 파일에서 정보에 드는 것과 본문의 지문을 이은 것. 하나라도 없으면 없다 */
export async function findAboutSha(files: RepoFile[], config: string) {
  const [file, body] = FILES.map((path) => files.find((file) => file.path === path)?.sha);
  return file && body ? `${await configSha("about", config, file)} ${body}` : undefined;
}

export const toAboutFiles = (aboutSha: string): RepoFile[] => aboutSha.split(" ").map((sha, index) => ({ path: FILES[index], sha: fileShaOf(sha) }));

export async function readAbout(token: string, aboutSha: string): Promise<AboutDocument> {
  const [profile, body] = await Promise.all(toAboutFiles(aboutSha).map(({ sha }) => readFile(token, sha)));
  return { ...parseProfile(profile), body };
}

/** 블로그의 정보 화면과 같게 그린다 */
export const toSource = ({ body }: AboutDocument): PreviewSource => ({ body, imagePath: "", math: true, mermaid: true, isAbout: true });
