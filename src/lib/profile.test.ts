import { expect, test } from "vitest";
import { parseProfile } from "./profile";
import { findSkills, readSkills, skillsImage, writeSkills } from "./skills";

test("모르는 항목이 있거나 빠진 항목이 있는 정보 파일은 읽지 않는다", () => {
  expect(() => parseProfile("{}")).toThrow("정보 파일의 모양이 다릅니다");
  expect(() => parseProfile("잘못 쓴 파일")).toThrow("정보 파일의 모양이 다릅니다");
});

test("띄어쓰기나 점을 빼고 써도 아이콘을 찾는다", () => {
  const find = (query: string) => findSkills(query).map(({ id }) => id);
  expect(find("next.js")).toEqual(["nextjs"]);
  expect(find("NextJS")).toEqual(["nextjs"]);
  expect(find("vs code")).toContain("vscode");
  expect(find("없는것")).toEqual([]);
  expect(skillsImage(["react", "git"])).toBe("https://skillicons.dev/icons?i=react,git&perline=8");
});

test("기술 아이콘을 고치면 고른 아이콘 말고는 그대로 둔다", () => {
  expect(writeSkills(["react", "git"])).toBe("![React, Git](https://skillicons.dev/icons?i=react,git&perline=8)");
  expect(readSkills("(https://skillicons.dev/icons?theme=light&i=react,git,react)")).toEqual(["react", "git"]);
  expect(readSkills("(/assets/img/a.png)")).toBeNull();
  const raw = { target: "(https://skillicons.dev/icons?theme=light&i=react)", attrs: "{: .left}", caption: "" };
  expect(writeSkills(["git"], raw)).toBe("![Git](https://skillicons.dev/icons?theme=light&i=git){: .left}");
});
