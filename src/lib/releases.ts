/**
 * 릴리스 노트 — 이 파일 하나가 원본이다.
 * GitHub 릴리스 본문(`npm run release:notes -- <버전>`)이 여기서 만들어진다.
 * 새 버전은 배열 맨 앞에 넣고 package.json 의 version 도 같이 올린다. 글만 바뀐 배포는 적지 않는다.
 */

export type ReleaseItem = {
  /** 굵게 보일 앞머리 (없으면 본문만) */
  title?: string;
  text: string;
};

export type SectionKind = "new" | "ui" | "fix";

export type Release = {
  version: string;
  /** YYYY-MM-DD */
  date: string;
  title: string;
  intro?: string;
  sections: { kind: SectionKind; items: ReleaseItem[] }[];
};

const SECTION_TITLE: Record<SectionKind, string> = {
  new: "✨ 할 수 있는 것",
  ui: "🎨 화면 정리",
  fix: "🐛 고친 것",
};

export const RELEASES: Release[] = [];

export const findRelease = (version: string) =>
  RELEASES.find((release) => release.version === version.replace(/^v/, ""));

export const releaseTitle = ({ version, title }: Release) => `v${version} — ${title}`;

/** GitHub 릴리스 본문 (마크다운) */
export function releaseMarkdown(release: Release) {
  const sections = release.sections.map(({ kind, items }) =>
    [
      `### ${SECTION_TITLE[kind]}`,
      items.map(({ title, text }) => (title ? `- **${title}:** ${text}` : `- ${text}`)).join("\n"),
    ].join("\n\n"),
  );
  return `${[`## ${releaseTitle(release)}`, release.intro, ...sections].filter(Boolean).join("\n\n")}\n`;
}
