import { DeployError } from "../admin/deploy";
import type { CommitFile, FileChange, RepoFile } from "../admin/github";
import { toPatch } from "../admin/patch";
import { t } from "../i18n";
import { readMark, type Applied, type Remote } from "./remote";

/** 체험할 때 볼 경우. 주소 끝에 붙인다 (#/update/pick) */
const CASES = ["pick", "permission", "fail"] as const;
type Case = (typeof CASES)[number];

type Tree = Record<string, string>;
const SAVE_TIME = 1500;
const BUILD_TIME = 2500;

const css = (accent: string, isNew: boolean) =>
  [":root {", `  --accent: ${accent};`, "  --radius: 4px;", ...(isNew ? ["  --selection: #3e4452;"] : []), "}", "", ...(isNew ? ['[data-color="nord"] {', "  --bg: #2e3440;", "  --accent: #88c0d0;", "}", ""] : [])].join("\n");
const listFile = (title: string, count: string, isNew: boolean) =>
  ["export const latestPosts = {", `  title: "${title}",`, '  link: "/list/",', "  show: {", "    date: true,", "  },", `  count: ${count},`, ...(isNew ? ['  color: "one",'] : []), "};", ""].join("\n");

const PLAIN = ["app/layout.tsx", "app/globals-print.css", "components/editor/activity-bar.tsx", "components/editor/settings-menu.tsx", "components/editor/settings-sheet.tsx", "components/ui/menu.tsx", "hooks/use-root-data.ts", "lib/preferences.ts", "lib/themes.ts"];
const plain = (path: string, isNew: boolean) => {
  const name = path.split("/").at(-1)!.split(".")[0];
  return `// ${name}\nexport const themes = ["one", "github"${isNew ? ', "nord"' : ""}];\n`;
};

function makeTrees(kind: Case | undefined, from: string, to: string) {
  const make = (isNew: boolean): Tree => ({
    "package.json": `{\n  "name": "looks-like-code",\n  "version": "${isNew ? to : from}"\n}\n`,
    "src/app/globals.css": css("#526fff", isNew),
    "src/components/home/latest-posts.ts": listFile("Latest posts", isNew && kind === "pick" ? "{ list: 10, home: 5 }" : "10", isNew),
    ...Object.fromEntries(PLAIN.map((path) => [`src/${path}`, plain(path, isNew)])),
    ...(isNew && { "src/styles/nord.css": '[data-color="nord"] {\n  --bg: #2e3440;\n}\n' }),
    ...(kind === "permission" && { ".github/workflows/pages-deploy.yml": `name: Deploy\non: push\njobs:\n  deploy:\n    runs-on: ubuntu-${isNew ? "26.04" : "latest"}\n` }),
  });
  const base = make(false);
  return { base, theirs: make(true), mine: { ...base, "src/app/globals.css": css("#7c5cff", false), "src/components/home/latest-posts.ts": listFile("My posts", kind === "pick" ? "20" : "10", false) } as Tree };
}

const wait = (time: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, time);
    signal.addEventListener("abort", () => (clearTimeout(timer), reject(signal.reason)), { once: true });
  });

const createId = () => Array.from(crypto.getRandomValues(new Uint8Array(20)), (byte) => byte.toString(16).padStart(2, "0")).join("");

const compare = (before: Tree, after: Tree): CommitFile[] =>
  [...new Set([...Object.keys(before), ...Object.keys(after)])]
    .filter((path) => before[path] !== after[path])
    .map((path) => ({ filename: path, status: !(path in after) ? "removed" : path in before ? "modified" : "added", sha: null, ...toPatch(before[path] ?? "", after[path] ?? "") }));

/** 새 버전이 나온 것처럼 보여 준다. 파일은 여기 적은 것뿐이고, 저장소와 내 컴퓨터는 읽지도 쓰지도 않는다 */
export function createSample(name: string | undefined, installed: string): Remote {
  const kind = CASES.find((item) => item === name);
  const [major, minor] = installed.split(".").map(Number);
  const next = `${major}.${minor + 1}.0`;
  const { base, theirs, mine } = makeTrees(kind, installed, next);
  const contents = new Map<string, string>();
  const store = (tree: Tree): RepoFile[] =>
    Object.entries(tree).map(([path, text]) => {
      contents.set(text, text);
      return { path, sha: text };
    });
  const commits = new Map<string, Tree>([["main-0", mine]]);
  let head = "main-0";
  const parents = new Map<string, string>();
  let applied: Applied | null = null;
  let asked = 0;
  return {
    latest: async () => next,
    files: async (source, ref) => store(source === "template" ? (ref === `v${installed}` ? base : theirs) : commits.get(ref ?? head)!),
    read: async (_, sha) => new Blob([contents.get(sha) ?? sha]),
    applied: async () => applied,
    // 허용하고 돌아온 것처럼, 다시 물으면 된다고 답한다
    permission: async () => (asked++ ? { isAllowed: true } : { isAllowed: false, allowUrl: "https://github.com/settings/apps", approveUrl: "https://github.com/settings/installations" }),
    commit: async (message, prepare) => {
      await new Promise((resolve) => setTimeout(resolve, SAVE_TIME));
      const tree = { ...commits.get(head)! };
      for (const { path, content } of (await prepare(store(tree))) as FileChange[]) {
        if (content === null) delete tree[path];
        else tree[path] = String(content);
      }
      const parent = head;
      head = createId();
      parents.set(head, parent);
      commits.set(head, tree);
      const mark = readMark(message);
      applied = mark && { commit: head, parent, date: new Date().toISOString(), ...mark };
      return head;
    },
    changes: (commit) => compare(commits.get(parents.get(commit)!)!, commits.get(commit)!),
    follow: async (_, onStep, signal) => {
      await wait(BUILD_TIME, signal);
      if (kind === "fail" && applied) throw new DeployError(t("블로그를 만들지 못했습니다."), "https://github.com");
      onStep("site");
      await wait(BUILD_TIME, signal);
    },
  };
}
