import { t, tRaw } from "@/lib/i18n";
import { CALENDAR } from "@/lib/markdown/liquid";
import { writeSkills } from "@/lib/skills";
import { localize, type Snippet } from "./insert";

export type Syntax = Snippet & {
  group: string;
  name: string;
  /** 찾을 때 함께 보는 말 */
  keywords: string;
  help: string;
  example: string;
  /** 바로 넣지 않는 것의 짧은 모양 */
  short?: string;
  /** 바로 넣지 않고 창을 열어 고른다 */
  dialog?: "skills" | "link" | "post";
};

/** 분류, 이름, 찾는 말, 설명, 앞, 가운데, 뒤, 한 덩어리인지, 예시 */
type Entry = [string, string, string, string, string, string, string, boolean, string];

const ENTRIES: Entry[] = [
  ["글자", "제목", "h2 h3 heading", "큰 제목은 ##, 작은 제목은 ###", "## ", "제목", "", true, "## 트리의 개념\n### 이진 트리"],
  ["글자", "굵게", "bold 볼드 진하게", "", "**", "굵은 글씨", "**", false, "이 부분은 **꼭 기억할 것**"],
  ["글자", "기울임", "italic em 이탤릭 기울이기", "", "*", "기울인 글씨", "*", false, "*기울인 글씨*로 적기"],
  ["글자", "강조 밑줄", "ins underline", "굵은 글씨에 점선 밑줄을 긋습니다", "<ins>", "중요한 말", "</ins>", false, "트리는 <ins>최소 연결 트리</ins>라고도 불린다."],
  ["글자", "색 강조", "ins red blue color", "red, blue로 색을 정하고, thin을 더하면 굵지 않게 나옵니다", "<ins class=\"blue\">", "중요한 말", "</ins>", false, "<ins class=\"blue\">네트워크 주소</ins>와 <ins class=\"red\">브로드캐스트 주소</ins>"],
  ["글자", "취소선", "strike", "", "~~", "지울 말", "~~", false, "~~틀린 설명~~ 맞는 설명"],
  ["글자", "코드 글씨", "inline code", "문장 안에 코드를 넣습니다", "`", "코드", "`", false, "노드(`node`)와 간선(`edge`)"],
  ["글자", "파일 경로", "filepath", "", "`", "/경로/파일", "`{: .filepath}", false, "설정은 `/etc/nginx/nginx.conf`{: .filepath}에 있다."],
  ["글자", "링크", "link url 주소 새창", "이름과 주소, 새 창에서 열지를 정합니다", "[", "링크 이름", "](https://)", false, "[MDN 문서](https://developer.mozilla.org){: target=\"_blank\" }"],
  ["글자", "다른 글로 연결", "post link siteurl", "공개한 글을 목록에서 골라 잇습니다", "[#", "글 제목", "]({{site.url}}/posts/주소)", false, "[#그래프(`Graph`)]({{site.url}}/posts/graph)"],
  ["글자", "각주", "footnote", "글 맨 아래에 설명을 답니다", "[^", "이름", "]", false, "트리는 `DAG`[^dag]의 한 종류이다.\n\n[^dag]: 방향성이 있고 순환하지 않는 그래프"],
  ["문단", "목록", "list ul", "", "- ", "항목", "", true, "- 첫 번째\n- 두 번째"],
  ["문단", "번호 목록", "ol number", "", "1. ", "항목", "", true, "1. 첫 번째\n2. 두 번째"],
  ["문단", "할 일 목록", "check todo 체크 할일", "", "- [ ] ", "할 일", "", true, "- [x] 끝난 일\n- [ ] 남은 일"],
  ["문단", "용어 설명", "definition dl", "용어 아래에 뜻을 들여 씁니다", "- ", "용어", "\n  : 뜻", true, "- 이진 탐색 트리\n  : 특정 순서를 따르는 이진 트리"],
  ["문단", "인용", "quote 인용문", "", "> ", "인용할 내용", "", true, "> ex) 디렉토리 구조, 조직도 등"],
  ["문단", "안내 상자 · 정보", "prompt info", "", "> ", "내용", "\n{: .prompt-info}", true, "> 참고할 내용\n{: .prompt-info}"],
  ["문단", "안내 상자 · 팁", "prompt tip", "", "> ", "내용", "\n{: .prompt-tip}", true, "> 알아두면 좋은 내용\n{: .prompt-tip}"],
  ["문단", "안내 상자 · 주의", "prompt warning", "", "> ", "내용", "\n{: .prompt-warning}", true, "> 조심할 내용\n{: .prompt-warning}"],
  ["문단", "안내 상자 · 위험", "prompt danger", "", "> ", "내용", "\n{: .prompt-danger}", true, "> 하면 안 되는 내용\n{: .prompt-danger}"],
  ["문단", "접는 글", "details toggle 토글", "제목을 누르면 내용이 펼쳐집니다", "<details>\n<summary markdown=\"span\">", "제목", "</summary>\n\n내용\n\n</details>", true, "<details>\n<summary markdown=\"span\">정의</summary>\n\n노드와 간선을 하나로 모아 놓은 자료 구조\n\n</details>"],
  ["문단", "테두리 상자", "callout div", "빈 줄을 두고 안에 내용을 씁니다", "<div class=\"callout\">\n\n", "내용", "\n\n</div>", true, "<div class=\"callout\">\n\n1974년 IBM이 개발한 암호화 알고리즘\n\n</div>"],
  ["문단", "표", "table 테이블", "", "| ", "항목", " | 설명 |\n| --- | --- |\n| 내용 | 내용 |", true, "| 정렬 | 시간복잡도 |\n| --- | --- |\n| 버블 | O(n²) |\n| 퀵 | O(n log n) |"],
  ["문단", "이미지", "image img 사진 그림", "", "![", "이미지 설명", "](/assets/img/이미지.png)", true, "![트리 구조](/assets/img/computer-science/data-structure/tree/tree_1.png)"],
  ["문단", "크기 정한 이미지", "image width 사진 그림", "너비를 %로 정합니다", "![", "이미지 설명", "](/assets/img/이미지.png){: width=\"70%\"}", true, "![트리 구조](/assets/img/computer-science/data-structure/tree/tree_1.png){: width=\"70%\"}"],
  ["문단", "설명 붙은 이미지", "image caption 사진 그림", "이미지 바로 아래 줄에 _ 로 감쌉니다", "![", "이미지 설명", "](/assets/img/이미지.png)\n_아래에 보일 설명_", true, "![트리 구조](/assets/img/computer-science/data-structure/tree/tree_1.png)\n_트리의 기본 구조_"],
  ["문단", "테마별 이미지", "image light dark 사진 그림", "밝은 테마와 어두운 테마에서 다른 이미지를 보여 줍니다", "![", "밝은 이미지", "](/assets/img/밝은.png){: .light}\n![어두운 이미지](/assets/img/어두운.png){: .dark}", true, "![구조](/assets/img/cursor_light.png){: .light}\n![구조](/assets/img/cursor_dark.png){: .dark}"],
  ["문단", "구분선", "hr line 가로줄", "", "---", "", "", true, "위 내용\n\n---\n\n아래 내용"],
  ["코드와 수식", "코드 상자", "code block 코드블록", "언어를 적으면 색이 입혀집니다", "```ts\n", "코드를 입력하세요", "\n```", true, "```ts\nlet temp = 0;\n```"],
  ["코드와 수식", "파일 이름 붙은 코드", "code file", "코드 상자 위에 파일 이름을 보여 줍니다", "```ts\n", "코드를 입력하세요", "\n```\n{: file=\"파일이름.ts\"}", true, "```ts\nlet temp = 0;\n```\n{: file=\"bubble_sort.ts\"}"],
  ["코드와 수식", "수식", "math latex 수학", "글 정보에서 «수식 사용»을 켜야 보입니다", "$", "n - 1", "$", false, "간선은 항상 $n - 1$개이고 $a \\leq b$이다."],
  ["코드와 수식", "다이어그램", "mermaid diagram", "글 정보에서 «다이어그램 사용»을 켜야 보입니다", "```mermaid\nflowchart LR\n  ", "A[시작] --> B[끝]", "\n```", true, "```mermaid\nflowchart LR\n  A[요청] --> B[서버] --> C[응답]\n```"],
  ["공부용", "빈칸", "blank quiz 퀴즈", "채워 넣을 자리를 넓게 비워 둡니다", "(<span class=\"blank\">", "①", "</span>)", false, "3계층의 이름은 (<span class=\"blank\">①</span>)이다."],
  ["공부용", "객관식 보기", "choices quiz 지문 문제 시험", "하나만 골라지는 보기입니다. 줄을 더하면 보기가 늘어납니다", "1. ", "보기 1", "\n2. 보기 2\n3. 보기 3\n4. 보기 4\n{: .choices}", true, "1. 스택\n2. 큐\n3. 트리\n4. 그래프\n{: .choices}"],
  ["공부용", "메모", "memo note 답 적기", "읽는 사람이 적는 칸입니다. 적은 것은 그 브라우저에만 남습니다", "<div data-note=\"", "1번 답", "\"></div>", true, "<div data-note=\"1번 답\"></div>"],
];

/** 문법 안내에서 한 줄로 묶는 것. 줄의 이름과, 펼쳤을 때 고르는 종류의 이름 */
const BUNDLES: { name: string; kinds: Record<string, string> }[] = [
  { name: "강조", kinds: { 굵게: "굵게", 기울임: "기울임", "강조 밑줄": "밑줄", "색 강조": "색", 취소선: "취소선" } },
  { name: "코드 글씨", kinds: { "코드 글씨": "코드", "파일 경로": "파일 경로" } },
  { name: "링크", kinds: { 링크: "주소", "다른 글로 연결": "다른 글" } },
  { name: "목록", kinds: { 목록: "점", "번호 목록": "번호", "할 일 목록": "할 일", "용어 설명": "용어 설명" } },
  { name: "인용과 안내 상자", kinds: { 인용: "인용", "안내 상자 · 정보": "정보", "안내 상자 · 팁": "팁", "안내 상자 · 주의": "주의", "안내 상자 · 위험": "위험" } },
  { name: "이미지", kinds: { 이미지: "기본", "크기 정한 이미지": "크기", "설명 붙은 이미지": "설명", "테마별 이미지": "테마별" } },
  { name: "코드 상자", kinds: { "코드 상자": "기본", "파일 이름 붙은 코드": "파일 이름" } },
];

export type SyntaxRow = { name: string; group: string; items: { item: Syntax; kind: string }[] };

/** 비슷한 문법을 한 줄로 묶는다. 혼자인 것은 그대로 한 줄이다 */
export function bundleSyntax(syntax: Syntax[]): SyntaxRow[] {
  const rows = new Map<string, SyntaxRow>();
  for (const item of syntax) {
    const bundle = BUNDLES.find(({ kinds }) => item.name in kinds);
    const name = bundle?.name ?? item.name;
    const row = rows.get(name) ?? { name, group: item.group, items: [] };
    row.items.push({ item, kind: bundle?.kinds[item.name] ?? item.name });
    rows.set(name, row);
  }
  return [...rows.values()];
}

/** 목록에서 짧게 보여 주는 모양. 안내 상자는 첫 줄이 모두 같아 이름으로 알아볼 수 있는 줄을 보인다 */
export function shortOf(item: Syntax) {
  if (item.short) return tRaw(item.short);
  const { before, text, after } = localize(item);
  const lines = `${before}${text}${after}`.split("\n").map((line) => line.trim()).filter(Boolean);
  return (item.keywords.startsWith("prompt") ? lines.at(-1) : lines[0]) ?? "";
}

/** 이 블로그에서 쓰는 문법 전부. 문법 안내와 / 메뉴가 함께 쓴다 */
export const SYNTAX: Syntax[] = ENTRIES.map(([group, name, keywords, help, before, text, after, block, example]) => ({
  group,
  name,
  keywords,
  help,
  before,
  text,
  after,
  block,
  example,
  ...(name === "링크" && { dialog: "link" }),
  ...(name === "다른 글로 연결" && { dialog: "post" }),
}));

const ABOUT = { group: "정보 화면", before: "", text: "", after: "", block: true };

/** 정보 화면에서만 쓰는 문법을 앞에 더한다 */
export const ABOUT_SYNTAX: Syntax[] = [
  {
    ...ABOUT,
    name: "기술 아이콘",
    keywords: "skill icon tech stack 스택",
    help: "skillicons.dev의 아이콘을 골라 넣습니다",
    example: writeSkills(["react", "typescript", "nextjs"]),
    short: "![기술 이름](https://skillicons.dev/…)",
    dialog: "skills",
  },
  {
    ...ABOUT,
    name: "글 기록",
    keywords: "calendar grass jandi 잔디",
    help: "언제 글을 썼는지 보여 줍니다",
    before: CALENDAR,
    example: CALENDAR,
  },
  ...SYNTAX,
];

export const compact = (text: string) => text.toLowerCase().replace(/\s/g, "");

export function searchSyntax(syntax: Syntax[], query: string) {
  const word = compact(query);
  return syntax.filter(({ name, keywords, group }) => compact(`${name} ${t(name, { context: "syntax" })} ${keywords} ${t(keywords)} ${group} ${t(group)}`).includes(word));
}

/** 줄 맨 앞이나 빈칸, 여는 괄호 뒤에 / 를 쓰면 메뉴를 연다. 주소나 날짜 안의 / 는 아니고, ]( 뒤는 링크의 주소를 적는 자리다 */
export function findSlash(text: string, caret: number) {
  const word = /(?:^|\s|(?:^|[^\]])[(「『“])\/([^\s/]*)$/.exec(text.slice(0, caret))?.[1];
  return word === undefined ? null : { from: caret - word.length - 1, query: word };
}
