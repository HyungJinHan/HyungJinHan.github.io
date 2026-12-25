import { template } from "@/config/template";

export const KINDS = {
  bug: {
    name: "버그",
    label: "bug",
    title: "예: 사파리에서 터미널이 닫히지 않습니다",
    body: "무엇을 했을 때 어떻게 되었는지, 어떤 브라우저에서 보았는지 적어 주세요.",
  },
  feature: {
    name: "기능 요청",
    label: "enhancement",
    title: "예: 글 목록을 카드로도 보고 싶습니다",
    body: "어떤 때 필요한지 적어 주시면 만드는 데 도움이 됩니다.",
  },
  question: { name: "문의", label: "question", title: "예: 도메인 없이도 쓸 수 있나요?", body: "궁금한 것을 편하게 적어 주세요." },
} as const;

export type Kind = keyof typeof KINDS;
export type Contact = { kind: Kind; title: string; body: string; version: string };

/** 문의 서버가 없으면 자기 GitHub 계정으로만 올릴 수 있다 */
export const hasServer = template.contactServer !== "" && template.turnstileKey !== "";

/** 길이 제한. contact-worker 의 LIMIT 과 같다 */
export const LIMIT = { title: 100, body: 5000 };

/** GitHub 는 긴 주소를 열지 못한다. 로그인하지 않았으면 로그인 화면을 거치면서 주소가 더 길어진다 */
const MAX_URL = 4800;

/** 적은 내용이 채워진 GitHub 의 새 이슈 화면. 내용이 길어 담지 못하면 null */
export function newIssueUrl({ kind, title, body, version }: Contact) {
  const { name, label } = KINDS[kind];
  const query = new URLSearchParams({ title: `[${name}] ${title}`, body: `${body}\n\n---\n버전 ${version}`, labels: label });
  const url = `https://github.com/${template.repo}/issues/new?${query}`;
  return url.length <= MAX_URL ? url : null;
}

export type SendError = "not_human" | "failed";

/** 올린 문의의 주소를 돌려준다 */
export async function sendContact(contact: Contact, token: string): Promise<{ url: string } | { error: SendError }> {
  try {
    const response = await fetch(template.contactServer, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...contact, token }),
    });
    const { url, error } = await response.json();
    if (response.ok && typeof url === "string" && url.startsWith("https://github.com/")) return { url };
    return { error: error === "not_human" ? "not_human" : "failed" };
  } catch {
    return { error: "failed" };
  }
}

export type PostedContact = { number: number; title: string; kind: string; isClosed: boolean; comments: number; /** 올린 때 */ createdAt: string };

type Issue = { number: number; created_at: string; title: string; state: string; comments: number; pull_request?: unknown; labels: { name: string }[] };

export function toPosted(issues: Issue[]): PostedContact[] {
  return issues
    .filter(({ pull_request }) => !pull_request)
    .flatMap(({ number, title, state, comments, labels, created_at: createdAt }) => {
      const kind = Object.values(KINDS).find(({ label }) => labels.some(({ name }) => name === label));
      if (!kind) return [];
      return [{ number, title: title.replace(`[${kind.name}] `, ""), kind: kind.name, isClosed: state === "closed", comments, createdAt }];
    });
}

/** 올라온 문의. 최근 것부터 */
export async function fetchPosted(): Promise<PostedContact[]> {
  const response = await fetch(`https://api.github.com/repos/${template.repo}/issues?state=all&per_page=100`);
  if (!response.ok) throw new Error(String(response.status));
  return toPosted(await response.json());
}
