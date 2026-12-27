import { site } from "@/config/site";
import { template, templateLinks } from "@/config/template";
import { nameOf, t } from "@/lib/i18n";
import type { ExplorerFolder, ExplorerPost } from "@/lib/posts/explorer-tree";
import type { RootData } from "@/lib/preferences";

export type Tone = "text" | "dim" | "string" | "folder" | "link" | "error" | "mark" | "here" | "rule";
export type Span = { text: string; tone: Tone; /** https:// 로 시작하면 새 창으로 연다 */ href?: string; /** 뒤의 글을 나란히 맞춘다 */ isWide?: boolean; /** 누르면 대신 친다. 빈칸으로 끝나면 나머지를 기다린다 */ command?: string };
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

type Command = {
  name: string;
  windows?: string;
  /** 뒤에 함께 칠 것 */
  target?: string;
  about: string;
  /** help cd 처럼 하나만 물었을 때 덧붙일 말 */
  more?: string;
};

const MAIN: Command[] = [
  { name: "ls", windows: "ls, dir", about: "글과 폴더 보기" },
  { name: "cd", target: "폴더", about: "폴더로 들어가기", more: "(cd .. 은 위로)" },
  { name: "open", target: "글", about: "글 열기" },
  { name: "grep", target: "낱말", about: "글 찾기", more: "(제목에서)" },
  { name: "theme", about: "밝기 바꾸기", more: "(밝게 · 어둡게)" },
  { name: "game", about: "게임하기" },
];
const OTHERS: Command[] = [
  { name: "whoami", about: "소개" },
  { name: "credits", about: "템플릿 정보" },
  { name: "clear", windows: "clear, cls", about: "화면 지우기" },
];
const COMMANDS: Command[] = [...MAIN, ...OTHERS, { name: "help", target: "명령", about: "쓰는 법 보기" }];

/** 이름만 쳐도 시작한다 */
const GAMES = [
  { name: "race", about: "토끼와 거북이. 코드를 쳐서 토끼를 이기기" },
  { name: "swim", about: "헤엄치는 거북이. 괄호 사이를 지나가기" },
] as const;

export const SHELL_NAME: Record<System, string> = { mac: "zsh", windows: "PowerShell", linux: "bash" };
/** 문장 안의 «명령» 자리를 누를 수 있는 글자로 바꾼다. 언어마다 명령이 놓이는 자리가 다르다 */
const sentence = (text: string): Line =>
  text
    .split(/«(.+?)»/)
    .map((part, index) => (index % 2 ? { ...span(part, "string"), command: part } : span(part, "dim")))
    .filter((part) => part.text);
export const welcome = () => sentence(t("«help»를 치거나 누르면 쓸 수 있는 명령이 나옵니다."));

/** 블로그 이름이 컴퓨터 이름처럼 나온다. 빈칸이 있으면 이어 붙인다 */
const HOST = site.title.trim().replace(/\s+/g, "-");

export function prompt(os: System, folders: string[]): Line {
  const cwd = folders.map((name) => nameOf(name));
  if (os === "windows") return [span(`PS C:\\${[HOST, ...cwd].join("\\")}> `)];
  return [span("❯ ", "string")];
}

/** 명령을 치는 줄 위에 지금 폴더와 글의 수를 적는다. PowerShell 은 한 줄에 함께 적는다 */
export function promptHeading(os: System, { folders, cwd }: Place): Line[] {
  const inside = here({ folders, cwd });
  return heading(os, cwd, allPosts(inside.folders).length + inside.posts.length);
}

export const homeHeading = (os: System, count?: number) => heading(os, [], count);

function heading(os: System, cwd: string[], count?: number): Line[] {
  if (os === "windows") return [];
  const path = [HOST, ...cwd.map((name) => nameOf(name))];
  const parents = ["~", ...path.slice(0, -1)];
  const line = [span(`${parents.join("/")}/`, "link"), span(path.at(-1)!, "here"), span(" main", "string"), span("", "rule")];
  return [count === undefined ? line : [...line, span(t("글 {{count}}개", { count }), "dim")]];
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
      return help(target, context.os);
    case "ls":
    case "dir": {
      const { folders, posts } = here(context);
      return { lines: [...folders.map((folder) => [span(`${nameOf(folder.name)}/`, "folder")]), ...posts.map((post) => [postLink(post)])] };
    }
    case "cd":
      return changeFolder(target, context);
    case "open":
      return open(target, context);
    case "grep":
      return grep(target, context);
    case "whoami": {
      const { name: owner, job, tagline } = context.owner;
      const hint = sentence(t("«help»로 명령 보기, «game»으로 게임 고르기"));
      return { lines: [[span(owner, "string"), span(` · ${job}`)], [span(tagline)], hint] };
    }
    case "credits":
      return { lines: credits(context.owner) };
    case "theme":
    case "race":
    case "swim":
      return { lines: [], effect: { type: name } };
    case "game":
      return play(target);
    case "clear":
    case "cls":
      return { lines: [], effect: { type: "clear" } };
    default:
      return { lines: [[span(t("{{name}} 명령은 없습니다.", { name }), "error")], welcome()] };
  }
}

const wide = (text: string, tone: Tone): Span => ({ ...span(text, tone), isWide: true });

/** 블로그와 그것을 만든 템플릿 */
const credits = ({ name }: Owner): Line[] => [
  [wide(site.title, "string"), span(name)],
  [wide(t("템플릿"), "dim"), span(template.name)],
  [wide(t("만든 사람"), "dim"), span(template.repo.split("/")[0])],
  [wide("GitHub", "dim"), { ...span(templateLinks.repo.replace("https://", ""), "link"), href: templateLinks.repo }],
];

const usageOf = ({ name, target }: Command) => (target ? `${name} ${t(target, { context: "argument" })}` : name);
/** 누르면 치는 명령. 뒤에 더 적어야 하면 거기까지만 친다 */
const button = (command: Command): Span => ({ ...span(usageOf(command), "string"), command: command.target ? `${command.name} ` : command.name });

function help(target: string, os: System): Result {
  if (!target) {
    const others = OTHERS.flatMap((command, index) => [span(index ? " · " : `${t("그 밖에")}: `, "dim"), button(command), span(` ${t(command.about)}`, "dim")]);
    return {
      lines: [
        ...MAIN.map((command) => [{ ...button(command), isWide: true }, span(t(command.about))]),
        others,
        [span(t("명령은 직접 치거나 눌러서 실행합니다."), "dim")],
      ],
    };
  }
  const command = COMMANDS.find(({ name, windows = name }) => windows.split(", ").includes(lower(target)));
  if (!command) return fail(t("{{target}} 명령은 없습니다.", { target }));
  if (command.name === "game") return play("");
  const { windows, about, more } = command;
  return { lines: [[wide((os === "windows" && windows) || usageOf(command), "string"), span(more ? `${t(about)} ${t(more)}` : t(about))]] };
}

function play(target: string): Result {
  if (!target) {
    const games = GAMES.map(({ name, about }) => [{ ...wide(name, "string"), command: `game ${name}` }, span(t(about))]);
    return { lines: [...games, [span(t("game swim처럼 치거나 이름을 누르면 시작합니다."), "dim")]] };
  }
  const game = pick([...GAMES], ({ name }) => name, target);
  return game ? { lines: [], effect: { type: game.name } } : fail(t("그런 게임이 없습니다: {{target}}", { target }));
}

function changeFolder(target: string, { folders, cwd }: Place): Result {
  let next = /^[~/\\]/.test(target) || !target ? [] : cwd;
  for (const part of target.split(/[/\\]/)) {
    if (!part || part === "." || part === "~") continue;
    if (part === "..") {
      next = next.slice(0, -1);
      continue;
    }
    const inside = here({ folders, cwd: next }).folders;
    // 다른 언어로 보고 있어도 원래 이름으로 들어갈 수 있다
    const folder = pick(inside, ({ name }) => nameOf(name), part) ?? pick(inside, ({ name }) => name, part);
    if (!folder) return fail(t("그런 폴더가 없습니다: {{target}}", { target }));
    next = [...next, folder.name];
  }
  return { lines: [], cwd: next };
}

function open(target: string, context: Context): Result {
  if (!target) return fail(t("열 글의 제목을 함께 적어 주세요. 예: open 트리"));
  const title = (post: ExplorerPost) => post.title;
  const post = pick(here(context).posts, title, target) ?? pick(allPosts(context.folders).map((found) => found.post), title, target);
  if (!post) return fail(t("그런 글이 없습니다: {{target}}", { target }));
  return { lines: [[span(`${t("글을 엽니다")}: `), postLink(post)]], effect: { type: "open", url: post.url } };
}

function grep(target: string, { folders }: Context): Result {
  if (!target) return fail(t("찾을 낱말을 함께 적어 주세요. 예: grep 트리"));
  const found = allPosts(folders).filter(({ post }) => lower(post.title).includes(lower(target)));
  const lines = found.map(({ post, path }) => {
    const at = lower(post.title).indexOf(lower(target));
    const part = (from: number, to: number | undefined, tone: Tone): Span => ({ ...span(post.title.slice(from, to), tone), href: post.url });
    const end = at + target.length;
    return [span(`${path.map((name) => nameOf(name)).join("/")}/`, "dim"), part(0, at, "link"), part(at, end, "mark"), part(end, undefined, "link")];
  });
  return { lines: [...lines, [span(found.length ? t("글 {{count}}개를 찾았습니다.", { count: found.length }) : t("찾은 글이 없습니다."), "dim")]] };
}

/** Tab 을 눌렀을 때. 하나로 정해지지 않으면 고를 수 있는 것을 보여 준다 */
export function complete(input: string, place: Place): { input: string; choices: Line[] } {
  const [, command, typed] = /^(\S+\s+)?(.*)$/.exec(input)!;
  const query = lower(typed);
  const inside = here(place);
  const folders = inside.folders.map(({ name }) => span(`${nameOf(name)}/`, "folder"));
  const posts = inside.posts.map(({ title }) => span(title, "link"));
  const names = COMMANDS.map(({ name }) => span(name, "string"));
  const games = GAMES.map(({ name }) => span(name, "string"));
  const pools: Record<string, Span[]> = { cd: folders, open: posts, game: games, help: names };
  const pool = command ? (pools[lower(command.trim())] ?? []) : names;
  const hits = pool.filter(({ text }) => lower(text).startsWith(query));
  if (!query || hits.length === 0) return { input, choices: [] };

  let shared = hits[0].text;
  for (const { text } of hits) while (!lower(text).startsWith(lower(shared))) shared = shared.slice(0, -1);
  if (hits.length > 1 && shared.length <= query.length) return { input, choices: hits.map((hit) => [hit]) };
  return { input: `${command ?? ""}${shared}${!command && hits.length === 1 ? " " : ""}`, choices: [] };
}
