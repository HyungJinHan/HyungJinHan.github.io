import { describe, expect, it } from "vitest";
import { buildExplorer } from "@/lib/posts/explorer-tree";
import { complete, prompt, run, type Line } from "./commands";

const post = (title: string) => ({ title, url: `/posts/${title}/`, date: "", updated: null });
const folders = buildExplorer([
  { categories: ["Computer Science", "Data Structure"], post: post("트리 (Tree)") },
  { categories: ["Computer Science", "Data Structure"], post: post("트라이") },
  { categories: ["Computer Science"], post: post("Tree 순회") },
  { categories: ["DevOps"], post: post("Docker") },
]);
const context = { folders, cwd: [] as string[], os: "mac" as const, owner: { name: "주인", job: "개발자", tagline: "안녕" } };
const text = (lines: Line[]) => lines.map((line) => line.map((span) => span.text).join(""));

describe("명령", () => {
  it("폴더를 먼저, 글을 나중에 보인다", () => {
    expect(text(run("ls", context).lines)).toEqual(["Computer Science/", "DevOps/"]);
    expect(text(run("dir", { ...context, cwd: ["Computer Science"] }).lines)).toEqual(["Data Structure/", "Tree 순회"]);
  });

  it.each([
    ["cd comp", [], ["Computer Science"]],
    ['cd "Computer Science"', [], ["Computer Science"]],
    ["cd Computer Science/data", [], ["Computer Science", "Data Structure"]],
    ["cd ..", ["Computer Science", "Data Structure"], ["Computer Science"]],
    ["cd ..\\..", ["Computer Science", "Data Structure"], []],
    ["cd ..", [], []],
    ["cd ~/devops", ["Computer Science"], ["DevOps"]],
    ["cd", ["DevOps"], []],
  ])("%s", (input, cwd, expected) => {
    expect(run(input, { ...context, cwd }).cwd).toEqual(expected);
  });

  it("없는 폴더 · 글 · 명령을 알린다", () => {
    expect(text(run("cd 없음", context).lines)).toEqual(["그런 폴더가 없습니다: 없음"]);
    expect(run("cd 없음", context).cwd).toBeUndefined();
    expect(text(run("open 없음", context).lines)).toEqual(["그런 글이 없습니다: 없음"]);
    expect(text(run("sudo rm", context).lines)[0]).toContain("sudo 명령은 없습니다");
  });

  it("지금 폴더의 글을 먼저 연다", () => {
    expect(run("open tree", context).effect).toEqual({ type: "open", url: "/posts/Tree 순회/" });
    expect(run("open tree", { ...context, cwd: ["Computer Science", "Data Structure"] }).effect).toEqual({ type: "open", url: "/posts/트리 (Tree)/" });
  });

  it("제목에서 찾은 곳을 표시한다", () => {
    const { lines } = run("grep TREE", context);
    expect(text(lines).at(-1)).toBe("글 2개를 찾았습니다.");
    expect(lines[0].find(({ tone }) => tone === "mark")?.text).toBe("Tree");
    expect(text(run("grep 없음", context).lines)).toEqual(["찾은 글이 없습니다."]);
  });

  it("컴퓨터마다 다른 앞머리와 명령을 보인다", () => {
    expect(text([prompt("mac", ["DevOps"]), prompt("windows", ["DevOps"]), prompt("linux", ["DevOps"])])).toEqual([
      "devlog.hhj/DevOps % ",
      "PS C:\\devlog.hhj\\DevOps> ",
      "guest@devlog.hhj:~/DevOps$ ",
    ]);
    expect(text(run("help clear", { ...context, os: "windows" }).lines).join()).toContain("clear, cls");
    expect(text(run("help clear", context).lines).join()).not.toContain("cls");
  });

  it("도움말은 명령마다 짧은 뜻을 함께, 이름을 붙이면 자세히 보인다", () => {
    const { lines } = run("help", context);
    expect(text(lines)).toHaveLength(8);
    expect(text(lines)[1]).toBe("cd 폴더폴더로 들어가기");
    expect(text(lines).join()).not.toMatch(/race|swim/);
    // 더 적어야 하는 명령은 빈칸으로 끝난다
    const commands = lines.flat().flatMap(({ command }) => command ?? []);
    expect(commands).toEqual(["ls", "cd ", "open ", "grep ", "theme", "game", "whoami", "clear"]);
    expect(text(run("help cd", context).lines)).toEqual(["cd 폴더폴더로 들어가기 (cd .. 은 위로)"]);
    expect(text(run("help 없음", context).lines)).toEqual(["없음 명령은 없습니다."]);
  });

  it("game 으로 고르거나 이름만 쳐서 시작한다", () => {
    expect(text(run("game", context).lines).join()).toMatch(/race.*swim/);
    expect(run("help game", context)).toEqual(run("game", context));
    expect(run("game swim", context).effect).toEqual({ type: "swim" });
    expect(run("game ra", context).effect).toEqual({ type: "race" });
    expect(run("swim", context).effect).toEqual({ type: "swim" });
    expect(text(run("game 테트리스", context).lines)).toEqual(["그런 게임이 없습니다: 테트리스"]);
  });
});

describe("Tab 채우기", () => {
  it.each([
    ["gr", [], "grep "],
    ["cd dev", [], "cd DevOps/"],
    ["game s", [], "game swim"],
    ["help wh", [], "help whoami"],
    ["open 트", ["Computer Science", "Data Structure"], "open 트"],
    ["ls 뭐", [], "ls 뭐"],
    ["", [], ""],
  ])("«%s»", (input, cwd, expected) => {
    expect(complete(input, { folders, cwd }).input).toBe(expected);
  });

  it("여럿이면 고를 것을 보인다", () => {
    expect(text(complete("open 트", { folders, cwd: ["Computer Science", "Data Structure"] }).choices)).toEqual(["트리 (Tree)", "트라이"]);
  });
});
