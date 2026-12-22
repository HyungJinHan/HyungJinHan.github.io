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

export const RELEASES: Release[] = [
  {
    version: "2.1.0",
    date: "2026-12-22",
    title: "글 관리 로그인",
    intro: "블로그 안에서 글을 쓰고 관리하기 위한 첫 단계예요. 읽는 화면은 그대로예요.",
    sections: [
      {
        kind: "new",
        items: [
          { title: "글 관리", text: "블로그 주인만 GitHub 로 로그인해 발행한 글의 목록을 보고 찾을 수 있어요. 글쓰기는 다음에 넣어요." },
        ],
      },
    ],
  },
  {
    version: "2.0.1",
    date: "2026-12-22",
    title: "가늘어진 스크롤 바",
    sections: [
      {
        kind: "new",
        items: [{ title: "모두 접기", text: "휴대폰 탐색기에서도 펼친 폴더를 한 번에 접어요. 목록을 내려도 버튼이 위에 남아 있어요." }],
      },
      {
        kind: "ui",
        items: [
          { text: "스크롤 바를 가늘고 연하게 바꿨어요." },
          { text: "글 탐색기와 목차의 스크롤 바는 마우스를 올릴 때만 보여요." },
        ],
      },
    ],
  },
  {
    version: "2.0.0",
    date: "2026-12-22",
    title: "VS Code 를 닮은 새 블로그",
    intro: "블로그를 처음부터 새로 만들었어요. 글과 글 주소, 댓글은 예전 그대로예요.",
    sections: [
      {
        kind: "new",
        items: [
          { title: "글 탐색기", text: "왼쪽에서 카테고리 폴더를 펼쳐 글을 바로 열어요. 아래 타임라인에는 최근에 고친 글이 모여 있어요." },
          { title: "검색", text: "/ 키나 위쪽 검색창으로 열어요. 제목, 태그와 카테고리, 본문에서 찾아요." },
          { title: "아카이브", text: "글을 커밋 그래프로 이어 보여 줘요. 갈래마다 카테고리 색이 달라요." },
          { title: "글 기록", text: "정보 화면에서 글을 쓴 날을 잔디로 볼 수 있어요. 연도도 고를 수 있어요." },
          { title: "빨라진 이미지", text: "화면 크기에 맞는 가벼운 이미지를 받아요. 눌러서 크게 볼 때는 원본이 나와요." },
          { title: "없는 주소", text: "주소가 틀리면 비슷한 글을 찾아 알려 줘요." },
          { title: "인터넷이 끊겨도", text: "읽던 글은 그대로 남고, 누른 화면은 다시 연결되면 이어서 열려요." },
        ],
      },
      {
        kind: "ui",
        items: [
          { text: "카테고리와 태그, 정보 화면을 확장 프로그램 창처럼 바꿨어요." },
          { text: "글 아래의 관련된 글과 댓글을 탭으로 묶었어요." },
          { text: "코드와 수식, 그래프를 새로 그렸어요. 테마를 바꾸면 색도 바로 바뀌어요." },
          { text: "글꼴을 Pretendard 로 바꿨어요. 한글과 영문이 더 고르게 보여요." },
          { text: "휴대폰에서는 아래 메뉴로 홈, 탐색기, 검색, 태그를 오가요." },
        ],
      },
      {
        kind: "fix",
        items: [
          { text: "홈의 한 쪽에 글이 10개보다 적게 보이기도 하던 문제" },
          { text: "검색 엔진에 대표 이미지 주소가 잘못 전해지던 문제" },
        ],
      },
    ],
  },
];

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
