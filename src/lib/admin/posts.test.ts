import { beforeEach, expect, test, vi } from "vitest";
import { loadPosts, type DeployedPost } from "./posts";

const deployed: DeployedPost[] = [
  { file: "_posts/a/2025-01-02-same.md", sha: "1", done: true, title: "그대로", categories: ["A"], tags: [], date: "2025.01.02", url: "/posts/same/", links: [] },
  { file: "_posts/a/2025-01-01-changed.md", sha: "1", done: true, title: "옛 제목", categories: ["A"], tags: [], date: "2025.01.01", url: "/posts/changed/", links: [] },
  { file: "_posts/a/2024-01-01-gone.md", sha: "1", done: true, title: "지운 글", categories: ["A"], tags: [], date: "2024.01.01", url: "/posts/gone/", links: [] },
];

const matter = (title: string, extra = "") =>
  `---\ntitle: ${title}\ndescription: d\ncategories: [Top, Sub]\ntags: [t]\n${extra}---\n\n본문`;

const blobs: Record<string, string> = {
  changed: matter("새 제목"),
  hidden: matter("숨긴 글", "published: false\ndate: '2025-03-04 01:00:00'\n"),
  broken: "---\ntitle: [\n---\n",
};

const tree = [
  { path: "README.md", sha: "x" },
  { path: "_posts/a/README.md", sha: "x" },
  { path: "_posts/a/2025-01-01-changed.md", sha: "changed" },
  { path: "_posts/a/2025-01-02-same.md", sha: "1" },
  { path: "_posts/b/2025-03-01-hidden.md", sha: "hidden" },
  { path: "_posts/b/2023-01-01-broken.md", sha: "broken" },
];

const reply = vi.fn(async (url: string) => new Response(blobs[/blobs\/(.+)$/.exec(url)![1]]));

beforeEach(() => {
  reply.mockClear();
  vi.stubGlobal("fetch", reply);
});

test("지금 main 에 있는 글을 최신순으로, 비공개까지 보인다", async () => {
  const posts = await loadPosts("t", tree, deployed);
  expect(posts.map(({ title, categories, date, status }) => [title, categories.join("/"), date, status])).toEqual([
    ["숨긴 글", "Top/Sub", "2025.03.04", "private"],
    ["그대로", "A", "2025.01.02", "published"],
    ["새 제목", "Top/Sub", "2025.01.01", "published"],
    ["broken", "", "2023.01.01", "private"],
  ]);
});

test("바뀌지 않은 글은 다시 읽지 않는다", async () => {
  await loadPosts("t", tree, deployed);
  expect(reply).toHaveBeenCalledTimes(3); // 바뀐 글 · 비공개 글 · 잘못 쓴 글
});
