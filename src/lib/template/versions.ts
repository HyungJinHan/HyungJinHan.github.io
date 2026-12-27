import type { Release } from "@/lib/releases";

/** version.json 의 내용. 새 버전이 있는지 볼 때는 이것만 받는다. 개수는 1.3.1 까지의 블로그가 알림에 쓴다 */
export type VersionInfo = { version: string; added: number; fixed: number };

const numbers = (version: string) => version.split(".").map(Number);

export function compareVersions(a: string, b: string) {
  const [left, right] = [numbers(a), numbers(b)];
  const index = left.findIndex((number, position) => number !== right[position]);
  return index < 0 ? 0 : left[index] - right[index];
}

/** 릴리스 노트에서 그 버전의 자리 */
export const releaseId = (version: string) => `v${version}`;

/** 1.14.0 과 1.14.1 은 한 묶음 */
export const minorOf = (version: string) => version.split(".").slice(0, 2).join(".");

export type ReleaseGroup = { id: string; /** 묶음의 처음 버전 */ main: Release; /** 그 뒤에 고친 버전, 나온 순서대로 */ updates: Release[] };

/** 최신 것부터 묶는다 */
export const groupReleases = (releases: Release[]): ReleaseGroup[] =>
  [...Map.groupBy(releases, ({ version }) => minorOf(version))].map(([id, items]) => {
    const [main, ...updates] = items.toReversed();
    return { id, main, updates };
  });

/** 0.0.x 만 올랐으면 수정 버전, 그보다 크게 올랐으면 기능 버전 */
export const isFeature = (from: string, to: string) => numbers(from).slice(0, 2).join() !== numbers(to).slice(0, 2).join();

export function toVersionInfo({ version, sections }: Release): VersionInfo {
  const count = (isFix: boolean) => sections.filter(({ kind }) => (kind === "fix") === isFix).reduce((sum, { items }) => sum + items.length, 0);
  return { version, added: count(false), fixed: count(true) };
}

/** from 다음부터 to 까지 */
export const releasesBetween = <T extends { version: string }>(releases: T[], from: string, to: string) =>
  releases.filter(({ version }) => compareVersions(version, from) > 0 && compareVersions(version, to) <= 0);

/** 숫자를 읽은 소리에 맞춘 조사. 1.0.1이 · 1.0.1로, 1.0.2가 · 1.0.2로. 조사가 없는 언어의 문장은 이 값을 쓰지 않는다 */
export function particleOf(version: string, particle: "이" | "로") {
  const last = version.at(-1)!;
  if (particle === "이") return "013678".includes(last) ? "이" : "가";
  return "036".includes(last) ? "으로" : "로";
}

/** 한국어로 적은 릴리스 노트를 화면의 언어로 옮긴다 */
export const localizeReleases = (releases: Release[], t: (text: string) => string): Release[] =>
  releases.map((release) => ({
    ...release,
    title: t(release.title),
    intro: release.intro && t(release.intro),
    sections: release.sections.map(({ kind, items }) => ({
      kind,
      items: items.map(({ title, text }) => ({ title: title && t(title), text: t(text) })),
    })),
  }));
