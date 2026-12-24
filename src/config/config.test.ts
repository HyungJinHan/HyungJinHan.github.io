import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { parseConfig, writeConfig } from "@/lib/config";
import { findConfigProblems } from "./check";
import { toJsonSchema } from "./json-schema";
import { SAMPLE, SAMPLE_SOURCE } from "./sample";

const check = (config: object) => findConfigProblems(JSON.stringify({ ...SAMPLE, ...config }), (path) => path === "assets/img/profile.png");

test("설정 파일을 잘못 적으면 어느 항목인지 알려 준다", () => {
  expect(check({})).toEqual([]);
  expect(findConfigProblems('{ "site": ', () => true)[0]).toContain("쉼표나 따옴표");
  expect(check({ site: { ...SAMPLE.site, titel: "a", postsPerPage: "10" } })).toEqual(["site.postsPerPage: 숫자로 적어 주세요.", "site: 없는 항목이 있습니다. 철자를 확인해 주세요. (titel)"]);
  expect(check({ license: undefined })).toEqual(["license: 항목이 빠졌습니다. 쓰지 않더라도 지우지 말고 비워 두세요."]);
  expect(check({ site: { ...SAMPLE.site, languages: ["fr"] } })).toEqual(["site.languages[0]: ko, en, ja 가운데에서 골라 주세요."]);
  expect(check({ site: { ...SAMPLE.site, title: " ", url: "blog.example.com" } }).map((problem) => problem.split(":")[0])).toEqual(["site.title", "site.url"]);
  expect(check({ images: { ...SAMPLE.images, icon: "/assets/img/none.png" } })[0]).toContain("images.icon: /assets/img/none.png 파일이 없습니다");
  expect(check({ profile: { ...SAMPLE.profile, links: [{ name: "", url: "github.com" }] } })).toEqual(["profile.links[0].url: https:// 부터 적어 주세요."]);
  expect(check({ admin: { loginServer: "https://login.example.com", clientId: "" } })).toHaveLength(1);
});

test("모르는 항목이 있거나 빠진 항목이 있는 설정 파일은 글 관리에서 읽지 않는다", () => {
  expect(() => parseConfig("잘못 쓴 파일")).toThrow("설정 파일의 모양이 다릅니다");
  expect(() => parseConfig(SAMPLE_SOURCE.replace('"title"', '"titel"'))).toThrow("(site.title, site)");
});

test("적은 항목만 바꾸고 나머지와 순서는 그대로 둔다", () => {
  expect(writeConfig(SAMPLE_SOURCE, { site: { title: "새 이름" } })).toBe(SAMPLE_SOURCE.replace('"블로그"', '"새 이름"'));
  // 바뀐 것이 없으면 손으로 띄어 쓴 모양까지 그대로다
  const mine = JSON.stringify(SAMPLE);
  expect(writeConfig(mine, { site: { title: "블로그" } })).toBe(mine);
});

test("VS Code 의 설명은 schema.ts 와 같다. 다르면 npm run config:schema", () => {
  expect(readFileSync("src/config/schema.json", "utf8")).toBe(toJsonSchema());
});
