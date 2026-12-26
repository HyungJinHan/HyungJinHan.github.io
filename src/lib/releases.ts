/**
 * 릴리스 노트 — 이 파일 하나가 원본이다.
 * GitHub 릴리스 본문(`npm run release:notes -- <버전>`), 설명 사이트의 릴리스 노트, 글 관리의 새 버전 알림이 여기서 만들어진다.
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

export const SECTION_TITLE: Record<SectionKind, string> = {
  new: "✨ 할 수 있는 것",
  ui: "🎨 화면 정리",
  fix: "🐛 고친 것",
};

export const RELEASES: Release[] = [
  {
    version: "1.8.3",
    date: "2026-12-27",
    title: "공개한 글이 홈에 나오게",
    sections: [{ kind: "fix", items: [{ text: "업로드하기 직전에 공개로 바꾼 글이 홈의 글 목록에 나오지 않던 문제" }] }],
  },
  {
    version: "1.8.2",
    date: "2026-12-26",
    title: "사진의 자리",
    sections: [
      { kind: "new", items: [{ text: "왼쪽이나 오른쪽에 둔 사진은 글을 아래로 이을지, 옆으로 흐르게 할지 고를 수 있어요. 아래로 이으면 사진 아래 글도 넣을 수 있어요." }] },
      { kind: "fix", items: [{ text: "사진을 왼쪽이나 오른쪽에 두면 글이 사진 옆에 붙던 문제" }] },
    ],
  },
  {
    version: "1.8.1",
    date: "2026-12-26",
    title: "네이버 검색 확인",
    sections: [{ kind: "new", items: [{ text: "네이버에서 받은 확인 태그를 블로그 설정에 붙여넣을 수 있어요. 이제 확인 파일을 따로 올리지 않아도 돼요." }] }],
  },
  {
    version: "1.8.0",
    date: "2026-12-26",
    title: "글자를 고르고 바로 꾸미기",
    sections: [
      {
        kind: "new",
        items: [
          { text: "글자를 고르고 주소를 붙여넣으면 바로 링크가 돼요." },
          { text: "글자를 고르고 괄호나 따옴표, 코드 기호를 누르면 지워지지 않고 양쪽에 붙어요." },
        ],
      },
    ],
  },
  {
    version: "1.7.0",
    date: "2026-12-26",
    title: "태그 고르기",
    sections: [
      {
        kind: "new",
        items: [{ text: "글 정보의 태그를 이미 쓴 것에서 고르거나 새로 만들 수 있어요. 여러 개를 이어서 고를 수 있고, 같은 카테고리의 글에서 쓴 태그가 맨 위에 나와요." }],
      },
    ],
  },
  {
    version: "1.6.0",
    date: "2026-12-26",
    title: "글쓰기가 편해졌어요",
    sections: [
      {
        kind: "new",
        items: [
          { text: "카테고리를 이미 쓴 것에서 고르거나 새로 만들 수 있어요. 큰 카테고리를 고르면 그 안의 작은 카테고리만 보여요." },
          { text: "인용문과 목록에서 Enter를 누르면 다음 줄에도 이어져요. 빈 줄에서 한 번 더 누르면 끝나요." },
          { text: "링크를 넣을 때 공개한 글을 목록에서 골라 이을 수 있어요." },
        ],
      },
      { kind: "fix", items: [{ text: "휴대폰에서 링크 창 같은 화면의 제목이 오른쪽으로 치우쳐 보이던 문제" }] },
    ],
  },
  {
    version: "1.5.5",
    date: "2026-12-26",
    title: "휴대폰의 창 모양 통일",
    sections: [
      { kind: "ui", items: [{ text: "휴대폰의 새 버전, 새 소식, 도움말 창도 목차나 설정처럼 터미널 모양으로 열려요. 새 버전이 있으면 도움말 맨 위에 보여요." }] },
      { kind: "fix", items: [{ text: "휴대폰에서 창을 닫을 때 내려가지 않고 바로 사라지던 문제" }] },
    ],
  },
  {
    version: "1.5.4",
    date: "2026-12-26",
    title: "코드처럼 보이는 페이지 번호",
    sections: [
      { kind: "ui", items: [{ text: "글 목록 아래의 페이지 번호가 코드처럼 보여요. 지금 페이지는 [3]처럼 대괄호로 표시하고, 숫자 색은 테마를 따라 바뀌어요." }] },
      { kind: "fix", items: [{ text: "일부 휴대폰에서 스크롤바가 두 개로 보이던 문제" }] },
    ],
  },
  {
    version: "1.5.3",
    date: "2026-12-26",
    title: "하단바를 가리지 않는 스크롤바",
    sections: [
      { kind: "ui", items: [{ text: "휴대폰의 스크롤바가 제목 줄과 하단바 사이에서만 움직여요. 스크롤할 때 나타났다가 멈추면 사라져요." }] },
      { kind: "fix", items: [{ text: "아주 좁은 휴대폰에서 영어와 일본어 첫 화면이 옆으로 조금 밀리던 문제" }] },
    ],
  },
  {
    version: "1.5.2",
    date: "2026-12-25",
    title: "느린 기기의 코드 색",
    sections: [{ kind: "fix", items: [{ text: "느린 기기에서 글쓰기 미리보기의 코드 색이 일부 빠지던 문제" }] }],
  },
  {
    version: "1.5.1",
    date: "2026-12-25",
    title: "휴대폰에서 업데이트 내용 보기",
    sections: [
      {
        kind: "ui",
        items: [
          { text: "휴대폰의 업데이트 화면에서 파일을 누르면 바뀐 내용이 아래에서 올라와요." },
          { text: "«변경 사항»의 업데이트 버튼을 «업데이트 내용 보기»로 바꿨어요. 누르면 바뀔 내용을 먼저 보고, 다음 화면에서 업데이트해요." },
          { text: "업데이트를 저장하는 동안에는 닫지 말라고 알려 줘요." },
        ],
      },
    ],
  },
  {
    version: "1.5.0",
    date: "2026-12-25",
    title: "변경 사항에서 커밋 기록 보기",
    sections: [
      { kind: "new", items: [{ title: "커밋 기록", text: "글 관리의 «변경 사항» 맨 아래에서 블로그에 최근 올라간 커밋 15개를 볼 수 있어요. 누르면 GitHub에서 바뀐 내용이 열려요." }] },
      { kind: "ui", items: [{ text: "«변경 사항»의 칸 제목을 굵게 해서 칸이 어디서 나뉘는지 바로 보여요." }] },
      {
        kind: "fix",
        items: [
          { text: "글 관리에 로그인한 블로그 주인에게도 광고 차단 안내가 뜨던 문제" },
          { text: "광고 코드를 한 번 부르지 못했다고 광고 차단으로 보던 문제" },
        ],
      },
    ],
  },
  {
    version: "1.4.0",
    date: "2026-12-25",
    title: "템플릿 정보와 조회수 이어 세기",
    sections: [
      {
        kind: "new",
        items: [
          { title: "템플릿 정보", text: "프로필 메뉴와 터미널의 credits 명령에서 이 블로그를 만든 템플릿과 GitHub 링크를 볼 수 있어요." },
          { title: "조회수 이어 세기", text: "블로그 주소를 바꿔도 예전 주소를 적어 두면 조회수가 이어져요." },
        ],
      },
      { kind: "fix", items: [{ text: "카테고리를 비운 비공개 글이 있으면 블로그를 만들지 못하던 문제" }, { text: "화면의 언어를 하나만 쓰면 배포 전 검사에서 멈추던 문제" }] },
    ],
  },
  {
    version: "1.3.2",
    date: "2026-12-25",
    title: "새 버전 알림 다듬기",
    sections: [
      { kind: "ui", items: [{ text: "새 버전 알림의 문구를 짧고 또렷하게 바꿨어요." }] },
      { kind: "fix", items: [{ text: "업데이트를 끝낸 뒤 새로고침하지 않으면, 더 새 버전이 나와도 업데이트 화면에 이전 결과가 남아 있던 문제" }] },
    ],
  },
  {
    version: "1.3.1",
    date: "2026-12-25",
    title: "새 소식이 열리지 않던 문제 고치기",
    sections: [{ kind: "fix", items: [{ text: "글 목록이 아닌 화면에서 톱니의 «새 소식»을 눌러도 창이 열리지 않던 문제" }] }],
  },
  {
    version: "1.3.0",
    date: "2026-12-25",
    title: "업데이트 끝난 뒤의 안내와 되돌리기",
    sections: [
      {
        kind: "new",
        items: [
          { title: "업데이트가 끝나면 알림", text: "업데이트가 끝나면 화면 위에 알림과 폭죽이 나와요. 바로 새로고침해서 새 버전으로 열 수 있어요." },
          { title: "변경 사항에서 되돌리기", text: "쓰고 있는 템플릿 버전이 «변경 사항»에 나와요. 업데이트한 뒤 7일 동안은 여기에서 이전 버전으로 되돌릴 수 있어요." },
        ],
      },
      { kind: "fix", items: [{ text: "업데이트 화면을 벗어나면 되돌리기 버튼을 다시 찾을 수 없던 문제" }] },
    ],
  },
  {
    version: "1.2.1",
    date: "2026-12-25",
    title: "업데이트에서 안 쓰는 사진 빼기",
    sections: [{ kind: "fix", items: [{ text: "안내 글을 지운 블로그에도 업데이트할 때 안내 글의 사진이 들어오던 문제" }] }],
  },
  {
    version: "1.2.0",
    date: "2026-12-24",
    title: "고정한 글과 예시 글 정리",
    sections: [
      {
        kind: "new",
        items: [
          { title: "맨 위에 고정한 글", text: "첫 화면에서 고정한 글을 최근 글과 따로 묶어 보여 줘요. 글 정보에서 «맨 위에 고정»을 켜면 돼요." },
          { title: "예시 글 한 번에 비공개로", text: "다 읽은 예시 글을 지우지 않고 한 번에 비공개로 바꿔요. 나중에 «비공개» 목록에서 다시 보거나 공개할 수 있어요." },
          { title: "움직이는 대표 이미지", text: "대표 이미지에 GIF를 넣으면 글에서 움직여요. 글 목록에서는 멈춰 있고, PC에서 마우스를 올린 글만 움직여요." },
          { title: "글쓴이 따로 적기", text: "글 파일에 author를 적으면 그 글만 다른 이름으로 나와요. 적지 않으면 지금처럼 내 이름이 나와요." },
        ],
      },
      { kind: "ui", items: [{ text: "첫 화면에서 블로그 소개와 글 목록 사이를 나눠서 어디부터 글인지 바로 보여요." }] },
    ],
  },
  {
    version: "1.1.1",
    date: "2026-12-24",
    title: "새 버전 바로 알기",
    sections: [{ kind: "fix", items: [{ text: "새 버전이 나와도 길게는 하루 뒤에야 숫자 배지가 붙던 문제" }] }],
  },
  {
    version: "1.1.0",
    date: "2026-12-24",
    title: "광고 차단 안내",
    sections: [
      {
        kind: "new",
        items: [
          { title: "광고 차단 안내", text: "블로그 설정에서 켜면 광고를 막아 둔 방문자에게 지친 거북이가 구석에서 한 번 부탁해요. 글은 가리지 않고, 닫으면 일주일 동안 나오지 않아요. 처음에는 꺼져 있어요." },
        ],
      },
    ],
  },
  {
    version: "1.0.0",
    date: "2026-12-24",
    title: "첫 버전",
    intro: "코드 편집기를 닮은 블로그 템플릿이에요.",
    sections: [
      {
        kind: "new",
        items: [
          { title: "블로그", text: "탐색기, 탭, 상태 표시줄이 있는 화면에서 글을 읽어요. 색 테마 네 가지를 고를 수 있어요. 추천은 One Dark인데, 개발자 본인의 취향이에요." },
          { title: "터미널", text: "명령을 쳐서 글을 찾고 열어요. 창을 끌어 키우거나 크게 볼 수 있고, 작은 게임도 두 개 있어요." },
          { title: "글 관리", text: "GitHub로 로그인해 브라우저에서 글을 쓰고 올려요. 연결하지 않고 파일로만 써도 돼요. 들어 있던 예시 글은 한 번에 지울 수 있어요." },
          { title: "글 관리 체험", text: "설명 사이트에서 로그인하지 않고 글 관리를 바로 써 볼 수 있어요. 올려 봐도 아무것도 바뀌지 않아요." },
          { title: "골라서 한 번에 올리기", text: "여러 개를 고쳤으면 올릴 것만 골라 한 번에 올려요. 이어서 올려도 앞에 올린 것이 어떻게 됐는지 모두 보여요." },
          { title: "진행 상황 창", text: "올린 것이 어디까지 됐는지 터미널처럼 아래쪽 창에서 봐요. 위쪽 선을 끌어 높이를 바꾸고, 접어 두어도 상태가 한 줄로 보여요." },
          { title: "프로필 사진 맞추기", text: "사진을 고르면 원 안의 자리와 크기를 직접 맞춰요. 가운데 안내선이 있어 얼굴이나 로고를 가운데에 두기 쉬워요." },
          { title: "프로필 사진 빼기", text: "사진 없이 쓰고 싶으면 정보에서 뺄 수 있어요. 첫 화면과 정보 화면, 공유 그림에서도 사진 자리가 없어져요." },
          { title: "링크 넣기", text: "글에 링크를 넣을 때 새 창에서 열지 고를 수 있어요. 새 창으로 열리는 링크에는 아이콘이 붙어요." },
          { title: "설명 글의 메모", text: "글 관리를 연결할 때 복사한 값을 메모에 모아 두고 다시 복사해요. 설명 글의 예시도 내 값으로 바뀌어요." },
          { title: "새 버전 알림", text: "템플릿이 바뀌면 글 관리에서 알려 줘요. 큰 변화는 창으로, 작은 고침은 구석의 알림으로 보여요. 업데이트할 때까지 톱니에 숫자가 붙어 있어요." },
          { title: "업데이트 버튼", text: "글 관리에서 버튼을 눌러 새 버전을 가져와요. 글과 사진은 그대로 두고, 내가 고친 파일은 새 버전과 합쳐요. 마음에 들지 않으면 되돌릴 수 있어요." },
          { title: "문의하기", text: "글 관리나 설명 사이트에서 궁금한 것을 물어보고, 올라온 문의와 답을 볼 수 있어요. 설명 사이트에서는 GitHub 계정이 없어도 돼요." },
          { title: "세 언어", text: "메뉴와 버튼을 한국어, 영어, 일본어로 볼 수 있어요. 글마다 번역 파일을 두면 글도 고른 언어로 보여요." },
          { title: "블로그 주소", text: "블로그 주소는 GitHub에서 저절로 읽어요. 저장소 이름은 마음대로 지어도 되고, 내아이디.github.io/blog 같은 주소에서도 열려요." },
          { title: "블로그 설정", text: "제목, 공유 그림, 파비콘, 화면 언어, 댓글, 조회수, 광고를 글 관리에서 바꿔요. 켠 것만 바깥 사이트를 불러요. 적용한 뒤에도 되돌릴 수 있어요." },
          { title: "설정 파일 하나", text: "글 관리를 쓰지 않아도 blog.config.json 하나에서 제목, 정보, 그림, 댓글, 번역까지 모두 바꿔요. 잘못 적으면 어느 항목인지 알려 줘요." },
        ],
      },
    ],
  },
];

/** 화면에는 이만큼만 보인다. 그보다 오래된 것은 GitHub 에서 본다 */
export const RECENT_COUNT = 10;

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
