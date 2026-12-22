import { expect, test } from "vitest";
import { parseProfile } from "./profile";
import { findSkills, skillsImage } from "./skills";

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
