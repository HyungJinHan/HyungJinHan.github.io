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
    version: "2.4.0",
    date: "2026-12-23",
    title: "색 테마와 터미널",
    intro: "블로그의 색을 네 가지 테마 가운데서 고를 수 있고, 편집기 아래에 터미널이 생겼어요.",
    sections: [
      {
        kind: "new",
        items: [
          { title: "색 테마", text: "One, GitHub, Dracula, Catppuccin 가운데서 골라요. 테마마다 밝은 색과 어두운 색이 있고, 코드와 댓글까지 같은 색으로 바뀌어요." },
          { title: "터미널", text: "PC에서 상태 줄의 터미널 버튼이나 Ctrl+` 를 누르면 열려요. 상태 줄 위쪽 선을 끌어 올려도 돼요. 첫 화면의 코드 위에서 실행을 눌러 볼 수도 있어요." },
          { title: "미니 게임", text: "터미널에서 game을 치면 토끼와 거북이, 헤엄치는 거북이 중에 골라 할 수 있어요. 휴대폰에서는 첫 화면의 게임을 눌러 헤엄치는 거북이를 할 수 있어요." },
        ],
      },
      {
        kind: "ui",
        items: [
          { title: "휴대폰의 테마 버튼", text: "아래 메뉴의 테마를 누르면 밝기와 색 테마를 고르는 창이 열려요." },
          { title: "휴대폰의 아래 창", text: "목차, 테마, 게임 창이 PC의 터미널과 같은 모양이에요. 윗줄을 끌면 목차와 게임 창의 크기가 바뀌고, 끝까지 내리면 닫혀요. 뒤가 어두워지지 않아 고른 색이 바로 보여요." },
          { title: "글 화면의 아래 메뉴", text: "목차가 두 번째 자리로 가고 태그는 늘 같은 자리에 있어요. 탐색기는 왼쪽 위 버튼으로 열어요." },
          { title: "기다릴 때의 거북이", text: "불러오기가 오래 걸리거나 로그인을 확인할 때 지나가는 거북이가 게임과 같은 픽셀 그림이에요." },
          { title: "헷갈리지 않는 글자", text: "본문에서 소문자 l과 대문자 I, 숫자 1이 서로 다르게 보여요." },
        ],
      },
    ],
  },
  {
    version: "2.3.0",
    date: "2026-12-23",
    title: "코드처럼 읽는 첫 화면",
    intro: "첫 화면의 소개와 글 목록을 편집기에 열린 코드 한 파일처럼 바꾸고, 블로그를 열어 둔 사이에 올라온 글을 알려요.",
    sections: [
      {
        kind: "new",
        items: [
          { title: "새 글 안내", text: "블로그를 열어 둔 사이에 새 글이 올라오면 알리고, 버튼을 누르면 새로 불러와요." },
          { title: "글 수정 안내", text: "지금 보고 있는 글이 수정되면 알려요. 나중에를 누르면 같은 내용으로 다시 알리지 않아요." },
          { title: "미리보기 따라가기", text: "글을 쓸 때 본문의 한 곳을 누르면 미리보기가 그 문단으로 옮겨 가요. 휴대폰에서는 미리보기를 열 때 고치던 곳부터 보여요." },
          { title: "설정", text: "왼쪽 아래 테마 버튼이 톱니로 바뀌었어요. 밝기와 화면 모양을 고르고, 자동으로 두면 쓰는 기기를 따라요." },
        ],
      },
      {
        kind: "ui",
        items: [
          { title: "첫 화면", text: "소개와 최근 글이 줄 번호가 이어지는 코드로 보이고, 한 화면에 더 많은 글이 들어와요." },
          { title: "왼쪽 메뉴", text: "블로그와 글 관리의 왼쪽 아이콘에 마우스를 올리거나 키보드로 고르면 이름이 말풍선으로 나와요." },
          { title: "창 버튼", text: "윈도우와 리눅스에서는 창 버튼이 오른쪽 위에 그 모양대로 보여요." },
        ],
      },
    ],
  },
  {
    version: "2.2.3",
    date: "2026-12-23",
    title: "움직이는 연락처 이모지",
    sections: [
      {
        kind: "ui",
        items: [
          { text: "정보 화면의 연락처와 글 기록 제목 옆 이모지도 움직여요." },
          { title: "연락처 제목", text: "글 관리의 정보 화면에서 연락처 제목과 이모지를 고칠 수 있어요." },
        ],
      },
    ],
  },
  {
    version: "2.2.2",
    date: "2026-12-23",
    title: "새 아이콘과 공유 그림",
    sections: [
      {
        kind: "ui",
        items: [
          { title: "공유 그림", text: "블로그 주소를 카카오톡 등에 보내면 그림과 한글 소개가 나와요. 글은 지금처럼 대표 이미지가 나와요." },
          { title: "아이콘", text: "브라우저 탭과 휴대폰 홈 화면의 아이콘을 또렷하게 바꿨어요." },
          { text: "카테고리 · 태그 · 아카이브 · 정보 화면의 탭 제목을 한글로 바꿨어요." },
        ],
      },
      {
        kind: "fix",
        items: [{ text: "글 관리에서 이미 올린 작은 사진을 고르면 미리보기가 깨지던 문제" }],
      },
    ],
  },
  {
    version: "2.2.1",
    date: "2026-12-23",
    title: "새 주소 hyungjinhan.com",
    intro: "예전 주소로 들어와도 새 주소의 같은 글로 넘어가요. 댓글과 조회 수도 그대로예요.",
    sections: [
      {
        kind: "ui",
        items: [{ text: "글 공유와 구독, 검색에 쓰는 주소를 모두 hyungjinhan.com 으로 바꿨어요." }],
      },
    ],
  },
  {
    version: "2.2.0",
    date: "2026-12-23",
    title: "블로그 안에서 글 쓰기",
    intro: "이제 글 관리에서 글을 쓰고 발행해요. 읽는 화면은 거의 그대로예요.",
    sections: [
      {
        kind: "new",
        items: [
          { title: "글 쓰기", text: "블로그에 나올 모습을 옆에서 보면서 써요. 쓰는 대로 브라우저에 저장되고, 문법 안내에서 골라 넣을 수 있어요." },
          { title: "발행", text: "달라진 줄을 확인하고 발행 · 수정 · 삭제해요. 블로그에 반영될 때까지 진행 상황이 보여요." },
          { title: "사진", text: "사진을 끌어다 놓거나 붙여 넣고 너비 · 위치 · 설명을 정해요. 큰 사진은 줄이고 촬영 위치 정보는 지워요." },
          { title: "비공개 글", text: "공개하지 않은 글과 쓰는 중인 글도 목록에서 골라 볼 수 있어요." },
          { title: "단축키", text: "저장, 실행 취소, 굵게, 줄 옮기기 등을 키보드로 해요." },
          { title: "정보 화면", text: "이름 · 링크 · 움짤 · 소개 글 · 기술 아이콘을 글 관리에서 고쳐요." },
        ],
      },
      {
        kind: "fix",
        items: [{ text: "프로필 그림과 로고가 동그란 테두리에 잘리던 문제" }],
      },
    ],
  },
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
