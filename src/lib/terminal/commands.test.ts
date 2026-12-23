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
    expect(text(run("help", { ...context, os: "windows" }).lines).join()).toContain("clear, cls");
    expect(text(run("help", context).lines).join()).not.toContain("cls");
  });
});

describe("Tab 채우기", () => {
  it.each([
    ["gr", [], "grep "],
    ["cd dev", [], "cd DevOps/"],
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
