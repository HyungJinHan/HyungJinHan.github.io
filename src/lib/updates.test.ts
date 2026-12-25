import { describe, expect, it } from "vitest";
import { dismissedKeys, findUpdate, type LatestPost } from "./updates";

const post = (name: string, version = "1"): LatestPost => ({ url: `/posts/${name}/`, title: name, version });
const known = (names: string[], viewing: LatestPost | null = null, dismissed: string[] = []) => ({
  urls: new Set(names.map((name) => post(name).url)),
  viewing,
  dismissed: new Set(dismissed),
});

describe("findUpdate", () => {
  it("바뀐 것이 없으면 알리지 않는다", () => {
    expect(findUpdate([post("a")], known(["a"], post("a")))).toBeNull();
  });

  it("새 글을 알리고 여러 개면 수를 적는다", () => {
    expect(findUpdate([post("b"), post("a")], known(["a"]))?.detail).toBe("b");
    expect(findUpdate([post("c"), post("b"), post("a")], known(["a"]))?.detail).toBe("c 외 1개");
  });

  it("보고 있는 글을 고쳤을 때만 수정을 알린다", () => {
    const latest = [post("a", "2"), post("b")];
    expect(findUpdate(latest, known(["a", "b"], post("a")))).toMatchObject({ detail: "a", path: "/posts/a/" });
    expect(findUpdate(latest, known(["a", "b"], post("b")))).toBeNull();
    expect(findUpdate(latest, known(["a", "b"]))).toBeNull();
  });

  it("나중에를 누른 것은 다시 알리지 않고, 그 뒤에 바뀐 것은 알린다", () => {
    const first = findUpdate([post("c"), post("b"), post("a")], known(["a"]))!;
    const dismissed = dismissedKeys(first);
    expect(findUpdate([post("c"), post("b"), post("a")], known(["a"], null, dismissed))).toBeNull();
    expect(findUpdate([post("d"), post("c"), post("b"), post("a")], known(["a"], null, dismissed))?.detail).toBe("d");

    const edited = findUpdate([post("a", "2")], known(["a"], post("a")))!;
    expect(findUpdate([post("a", "2")], known(["a"], post("a"), dismissedKeys(edited)))).toBeNull();
    expect(findUpdate([post("a", "3")], known(["a"], post("a"), dismissedKeys(edited)))).not.toBeNull();
  });

  it("번역을 더한 것은 새 글이 아니고, 보고 있는 번역을 고치면 알린다", () => {
    const translated = { url: "/en/posts/a/", title: "A", version: "2" };
    const latest = [{ ...post("a"), translations: [translated] }];
    expect(findUpdate(latest, known(["a"], post("a")))).toBeNull();
    expect(findUpdate(latest, known(["a"], { ...translated, version: "1" }))).toMatchObject({ detail: "A", path: "/en/posts/a/" });
  });
});
