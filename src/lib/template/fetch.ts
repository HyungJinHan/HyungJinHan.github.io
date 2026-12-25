import type { Release } from "@/lib/releases";
import { templateBase } from "@/config/template";
import type { VersionInfo } from "./versions";

async function read(path: string): Promise<unknown> {
  const response = await fetch(templateBase + path, { cache: "no-store", credentials: "omit" });
  if (!response.ok) throw new Error(`${path} ${response.status}`);
  return response.json();
}

export async function fetchLatest(): Promise<VersionInfo> {
  const latest = (await read("/version.json")) as VersionInfo;
  if (!/^\d+\.\d+\.\d+$/.test(latest.version)) throw new Error("version.json");
  return latest;
}

/** 설명 사이트가 언어마다 미리 옮겨 둔 것 중에서 고른다 */
export async function fetchReleases(language: string): Promise<Release[]> {
  const releases = ((await read("/releases.json")) as Record<string, Release[]>)[language];
  if (!Array.isArray(releases) || !releases.every(({ sections }) => Array.isArray(sections))) throw new Error("releases.json");
  return releases;
}
