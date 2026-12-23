import type { ExplorerFolder, ExplorerPost } from "@/lib/posts/explorer-tree";
import type { RootData } from "@/lib/preferences";

export type Tone = "text" | "dim" | "string" | "folder" | "link" | "error" | "mark";
export type Span = { text: string; tone: Tone; href?: string; /** 뒤의 글을 나란히 맞춘다 */ isWide?: boolean };
export type Line = Span[];
export type Owner = { name: string; job: string; tagline: string };
export type System = RootData["os"];
export type Place = { folders: ExplorerFolder[]; cwd: string[] };

type Context = Place & { owner: Owner; os: System };
/** 글자를 내보내는 것 말고 화면이 대신 해 주어야 하는 일 */
type Effect = { type: "open"; url: string } | { type: "theme" | "race" | "swim" | "clear" };
type Result = { lines: Line[]; cwd?: string[]; effect?: Effect };

const span = (text: string, tone: Tone = "text"): Span => ({ text, tone });
const fail = (text: string): Result => ({ lines: [[span(text, "error")]] });
const lower = (text: string) => text.toLowerCase();

const COMMANDS: { name: string; windows?: string; usage?: string; about: string }[] = [
  { name: "help", about: "쓸 수 있는 명령 보기" },
  { name: "ls", windows: "ls, dir", about: "이 폴더의 글과 폴더 보기" },
  { name: "cd", usage: "cd 폴더", about: "폴더로 들어가기 (cd .. 은 위로)" },
  { name: "open", usage: "open 글", about: "글 열기" },
  { name: "grep", usage: "grep 낱말", about: "글 제목에서 찾기" },
  { name: "whoami", about: "블로그 주인 소개" },
  { name: "theme", about: "밝은 테마와 어두운 테마 바꾸기" },
  { name: "race", about: "토끼와 거북이 경주" },
  { name: "swim", about: "헤엄치는 거북이" },
  { name: "clear", windows: "clear, cls", about: "화면 지우기" },
];

export const SHELL_NAME: Record<System, string> = { mac: "zsh", windows: "PowerShell", linux: "bash" };
export const WELCOME: Line = [span("help를 치면 쓸 수 있는 명령이 나옵니다.", "dim")];

export function prompt(os: System, cwd: string[]): Line {
  if (os === "windows") return [span(`PS C:\\${["devlog.hhj", ...cwd].join("\\")}> `)];
  if (os === "linux") return [span("guest@devlog.hhj", "string"), span(":"), span(["~", ...cwd].join("/"), "link"), span("$ ")];
  return [span(["devlog.hhj", ...cwd].join("/"), "string"), span(" % ", "dim")];
}

/** 폴더 안에 바로 있는 것. 맨 위에는 글이 없다 */
function here({ folders, cwd }: Place) {
  let inside: Pick<ExplorerFolder, "folders" | "posts"> = { folders, posts: [] };
  for (const name of cwd) inside = inside.folders.find((folder) => folder.name === name) ?? inside;
  return inside;
}

type FoundPost = { post: ExplorerPost; path: string[] };
const allPosts = (folders: ExplorerFolder[], path: string[] = []): FoundPost[] =>
  folders.flatMap(({ name, folders: inner, posts }) => [
    ...posts.map((post) => ({ post, path: [...path, name] })),
    ...allPosts(inner, [...path, name]),
  ]);

/** 똑같은 것, 그 글자로 시작하는 것, 들어 있는 것 순으로 고른다 */
function pick<T>(items: T[], name: (item: T) => string, wanted: string) {
  const query = lower(wanted);
  return (
    items.find((item) => lower(name(item)) === query) ??
    items.find((item) => lower(name(item)).startsWith(query)) ??
    items.find((item) => lower(name(item)).includes(query))
  );
}

const postLink = (post: ExplorerPost): Span => ({ ...span(post.title, "link"), href: post.url });

export function run(input: string, context: Context): Result {
  const [, name, rest] = /^(\S*)\s*(.*)$/.exec(input.trim())!;
  const target = rest.replace(/^(["'])(.*)\1$/, "$2");
  switch (name) {
    case "":
      return { lines: [] };
    case "help":
      return { lines: COMMANDS.map((command) => describe(command, context.os)) };
    case "ls":
    case "dir": {
      const { folders, posts } = here(context);
      return { lines: [...folders.map((folder) => [span(`${folder.name}/`, "folder")]), ...posts.map((post) => [postLink(post)])] };
    }
    case "cd":
      return changeFolder(target, context);
    case "open":
      return open(target, context);
    case "grep":
      return grep(target, context);
    case "whoami": {
      const { name: owner, job, tagline } = context.owner;
      const hint = [span("help", "string"), span("로 명령 보기, ", "dim"), span("swim", "string"), span("으로 게임하기", "dim")];
      return { lines: [[span(owner, "string"), span(` · ${job}`)], [span(tagline)], hint] };
    }
    case "theme":
    case "race":
    case "swim":
      return { lines: [], effect: { type: name } };
    case "clear":
    case "cls":
      return { lines: [], effect: { type: "clear" } };
    default:
      return fail(`${name} 명령은 없습니다. help를 치면 쓸 수 있는 명령이 나옵니다.`);
  }
}

const describe = ({ name, windows, usage = name, about }: (typeof COMMANDS)[number], os: System): Line => [
  { ...span((os === "windows" && windows) || usage, "string"), isWide: true },
  span(about),
];

function changeFolder(target: string, { folders, cwd }: Place): Result {
  let next = /^[~/\\]/.test(target) || !target ? [] : cwd;
  for (const part of target.split(/[/\\]/)) {
    if (!part || part === "." || part === "~") continue;
    if (part === "..") {
      next = next.slice(0, -1);
      continue;
    }
    const folder = pick(here({ folders, cwd: next }).folders, ({ name }) => name, part);
    if (!folder) return fail(`그런 폴더가 없습니다: ${target}`);
    next = [...next, folder.name];
  }
  return { lines: [], cwd: next };
}

function open(target: string, context: Context): Result {
  if (!target) return fail("열 글의 제목을 함께 적어 주세요. 예: open 트리");
  const title = (post: ExplorerPost) => post.title;
  const post = pick(here(context).posts, title, target) ?? pick(allPosts(context.folders).map((found) => found.post), title, target);
  if (!post) return fail(`그런 글이 없습니다: ${target}`);
  return { lines: [[span("글을 엽니다: "), postLink(post)]], effect: { type: "open", url: post.url } };
}

function grep(target: string, { folders }: Context): Result {
  if (!target) return fail("찾을 낱말을 함께 적어 주세요. 예: grep 트리");
  const found = allPosts(folders).filter(({ post }) => lower(post.title).includes(lower(target)));
  const lines = found.map(({ post, path }) => {
    const at = lower(post.title).indexOf(lower(target));
    const part = (from: number, to: number | undefined, tone: Tone): Span => ({ ...span(post.title.slice(from, to), tone), href: post.url });
    const end = at + target.length;
    return [span(`${path.join("/")}/`, "dim"), part(0, at, "link"), part(at, end, "mark"), part(end, undefined, "link")];
  });
  return { lines: [...lines, [span(found.length ? `글 ${found.length}개를 찾았습니다.` : "찾은 글이 없습니다.", "dim")]] };
}

/** Tab 을 눌렀을 때. 하나로 정해지지 않으면 고를 수 있는 것을 보여 준다 */
export function complete(input: string, place: Place): { input: string; choices: Line[] } {
  const [, command, typed] = /^(\S+\s+)?(.*)$/.exec(input)!;
  const query = lower(typed);
  const inside = here(place);
  const folders = inside.folders.map(({ name }) => span(`${name}/`, "folder"));
  const posts = inside.posts.map(({ title }) => span(title, "link"));
  const names = COMMANDS.map(({ name }) => span(name, "string"));
  const pool = !command ? names : command.trim() === "cd" ? folders : command.trim() === "open" ? posts : [];
  const hits = pool.filter(({ text }) => lower(text).startsWith(query));
  if (!query || hits.length === 0) return { input, choices: [] };

  let shared = hits[0].text;
  for (const { text } of hits) while (!lower(text).startsWith(lower(shared))) shared = shared.slice(0, -1);
  if (hits.length > 1 && shared.length <= query.length) return { input, choices: hits.map((hit) => [hit]) };
  return { input: `${command ?? ""}${shared}${!command && hits.length === 1 ? " " : ""}`, choices: [] };
}
