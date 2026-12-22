import { z } from "zod";
import { formatDate, parseKst } from "@/lib/posts/date";
import { parseFileName } from "@/lib/posts/file-name";
import { parseFrontMatter } from "@/lib/posts/front-matter";
import { listFiles, readFile, type RepoFile } from "./github";

// zod 는 빠르게 하려고 코드를 만들어 실행하는데, 글 관리 화면은 그것을 막아 두었다 (config/admin.ts)
z.config({ jitless: true });

export type PostStatus = "published" | "private";
export type ManagedPost = {
  file: string;
  /** 파일 내용의 지문. 내용이 같으면 같다 */
  sha: string;
  title: string;
  categories: string[];
  date: string;
  url: string;
  status: PostStatus;
  /** 다 쓴 글 */
  done: boolean;
};

/** 배포된 블로그에 있는 글 */
export type DeployedPost = Omit<ManagedPost, "status">;

function readPost({ path: file, sha }: RepoFile, source: string): ManagedPost {
  const name = parseFileName(file)!;
  const post = { file, sha, url: name.url, done: true, title: name.slug, categories: [], date: formatDate(parseKst(name.date)) };
  try {
    const parsed = parseFrontMatter(source, file);
    if (!parsed) return { ...post, status: "private" };
    const { title, categories, date, published, done } = parsed.data;
    return {
      ...post,
      title,
      categories,
      date: date ? formatDate(parseKst(date)) : post.date,
      done,
      status: published ? "published" : "private",
    };
  } catch {
    // 머리말을 잘못 쓴 글도 목록에는 있어야 고칠 수 있다
    return { ...post, status: "private" };
  }
}

/** main 에 지금 있는 글, 최신순. 배포한 뒤로 바뀌지 않은 글은 이미 아는 정보를 쓰고 나머지만 읽어 온다 */
export async function loadPosts(token: string, deployed: DeployedPost[]) {
  const known = new Map(deployed.map((post) => [post.file, post]));
  const load = async (file: RepoFile): Promise<ManagedPost> => {
    const post = known.get(file.path);
    return post?.sha === file.sha ? { ...post, status: "published" } : readPost(file, await readFile(token, file.sha));
  };
  const files = (await listFiles(token)).filter(({ path }) => path.startsWith("_posts/") && parseFileName(path));
  const order = new Map(deployed.map(({ file }, index) => [file, index]));
  const place = ({ file }: ManagedPost) => order.get(file) ?? -1;
  return (await Promise.all(files.map(load))).sort((a, b) => b.date.localeCompare(a.date) || place(a) - place(b));
}
