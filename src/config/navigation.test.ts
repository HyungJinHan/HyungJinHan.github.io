import { expect, test } from "vitest";
import { isCurrent } from "./navigation";

test.each(["/", "/page2/", "/en/", "/ja/"])("%s 에서는 메뉴의 홈을 표시한다", (pathname) => expect(isCurrent("/", pathname)).toBe(true));
test.each(["/en/posts/hello/", "/about/", "/england/"])("%s 는 홈이 아니다", (pathname) => expect(isCurrent("/", pathname)).toBe(false));
