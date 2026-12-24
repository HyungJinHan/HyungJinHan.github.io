import { expect, test } from "vitest";
import { accountName, findSite, readLinks } from "./sites";

test("주소를 보고 사이트를 알아본다", () => {
  expect(findSite("https://www.linkedin.com/in/me")).toEqual({ name: "LinkedIn", icon: "linkedin" });
  expect(findSite(" https://me.notion.site/a ")?.icon).toBe("notion");
  expect(findSite("https://velog.io/@me")).toEqual({ name: "velog.io" });
  // 이름만 비슷한 곳은 다른 사이트다
  expect(findSite("https://netflix.com")).toEqual({ name: "netflix.com" });
  expect(findSite("github.com/me")).toBeUndefined();
});

test("주소를 덜 적은 링크는 내지 않고, 비운 이름은 사이트 이름으로 채운다", () => {
  const links = [{ name: "", url: "https://github.com/me" }, { name: "준비 중", url: "https://" }, { name: "글", url: "https://example.com" }];
  expect(readLinks(links).map(({ name }) => name)).toEqual(["GitHub", "글"]);
});

test("주소에서 그곳에서 쓰는 이름을 읽는다", () => {
  expect(accountName("https://github.com/me/")).toBe("me");
  expect(accountName("https://me.notion.site/About-Me-0123456789abcdef0123456789abcdef")).toBe("About Me");
  expect(accountName("https://www.example.com")).toBe("example.com");
});
