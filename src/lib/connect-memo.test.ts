import { expect, test } from "vitest";
import { accountOf, readAddress, readValue } from "./connect-memo";

test("주소는 뒤에 붙은 것을 떼고 https 로 맞춘다", () => {
  expect(readValue("server", " https://blog-login.me.workers.dev/callback ").value).toBe("https://blog-login.me.workers.dev");
  expect(readValue("blog", "me.github.io/").value).toBe("https://me.github.io");
  expect(readValue("server", "서버 주소").problem).toBeDefined();
});

test("저장소 이름이 붙은 블로그 주소는 남기고, 화면 주소는 뗀다", () => {
  expect(readValue("blog", "https://me.github.io/blog/").value).toBe("https://me.github.io/blog");
  expect(readValue("blog", "https://me.github.io/blog/admin/#/").value).toBe("https://me.github.io/blog");
  expect(readValue("blog", "https://me.github.io/admin/").value).toBe("https://me.github.io");
  expect(readValue("blog", "https://blog.example.com/posts/a/").value).toBe("https://blog.example.com");
  expect(accountOf({ blog: "https://minsu.github.io/blog" })).toBe("minsu");
});

test("다른 값을 넣으면 받지 않는다", () => {
  expect(readValue("clientId", "Iv23abcdEFGH1234wxyz")).toEqual({ value: "Iv23abcdEFGH1234wxyz" });
  expect(readValue("clientId", "123456")).toMatchObject({ value: "", problem: expect.stringContaining("App ID") });
  for (const field of ["server", "clientId", "number"] as const) expect(readValue(field, "0123456789abcdef0123456789abcdef01234567")).toMatchObject({ value: "", problem: expect.stringContaining("비밀 값") });
});

test("번호는 화면에서 복사한 모양 그대로 받는다", () => {
  expect(readValue("number", '"id": 12345678,').value).toBe("12345678");
  expect(readValue("number", "minsu").problem).toBeDefined();
});

test("안내 버튼이 보낸 주소와 계정을 읽는다", () => {
  expect(readAddress("?blog=https%3A%2F%2Fblog.example.com&account=minsu")).toEqual({ blog: "https://blog.example.com", account: "minsu" });
  expect(readAddress("?blog=javascript:alert(1)&account=a/b")).toEqual({});
});

test("계정을 모르면 github.io 주소에서 읽는다", () => {
  expect(accountOf({ blog: "https://minsu.github.io" })).toBe("minsu");
  expect(accountOf({ blog: "https://blog.example.com" })).toBeUndefined();
  expect(accountOf({ blog: "https://a.github.io", account: "minsu" })).toBe("minsu");
});
