/** 글 관리를 연결하며 모으는 값. 모두 공개해도 되는 값이다 */
export const MEMO_FIELDS = ["blog", "server", "clientId", "number"] as const;
export type MemoField = (typeof MEMO_FIELDS)[number];
export type Memo = Partial<Record<MemoField | "account", string>>;

const STORAGE = "connect-memo";
/** GitHub 의 비밀 값은 0~9, a~f 로 된 40자다 */
const SECRET = /^[0-9a-f]{40}$/i;

const toOrigin = (text: string) => {
  const url = /^https?:\/\//i.test(text) ? text : `https://${text}`;
  return URL.canParse(url) && new URL(url).hostname.includes(".") ? `https://${new URL(url).host}` : "";
};

/** 아이디.github.io 뒤의 이름은 저장소다. 블로그 안의 화면을 열고 복사한 주소면 뺀다 */
const SCREENS = /^(?:admin|posts|about|archives|categories|tags|page\d+|ko|en|ja)$/;
function toBlog(text: string) {
  const origin = toOrigin(text);
  if (!/\.github\.io$/i.test(origin)) return origin;
  const [folder] = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`).pathname.split("/").filter(Boolean);
  return folder && !SCREENS.test(folder) ? `${origin}/${folder}` : origin;
}

/** 붙여 넣은 글자를 다듬는다. 그 칸의 값이 아니면 알릴 말을 준다 */
export function readValue(field: MemoField, pasted: string): { value: string; problem?: string } {
  const text = pasted.trim();
  if (!text) return { value: "" };
  if (SECRET.test(text)) return { value: "", problem: "비밀 값으로 보입니다. 여기에 넣지 말고 Cloudflare에 바로 붙여 넣으세요." };
  if (field === "blog" || field === "server") {
    const value = field === "blog" ? toBlog(text) : toOrigin(text);
    return value ? { value } : { value: "", problem: "https:// 로 시작하는 주소를 넣어 주세요." };
  }
  if (field === "clientId") return /^\d+$/.test(text) ? { value: "", problem: "App ID입니다. Iv로 시작하는 Client ID를 넣어 주세요." } : { value: text };
  const number = /^(?:"id"\s*:\s*)?(\d+),?$/.exec(text)?.[1];
  return number ? { value: number } : { value: "", problem: '"id" 옆의 숫자만 넣어 주세요.' };
}

/** 글 관리의 안내 버튼이 주소 뒤에 붙여 보낸 내 블로그 주소와 계정 */
export function readAddress(search: string): Memo {
  const query = new URLSearchParams(search);
  const { value: blog } = readValue("blog", query.get("blog") ?? "");
  const account = /^[\w-]+$/.exec(query.get("account") ?? "")?.[0];
  return { ...(blog && { blog }), ...(account && { account }) };
}

/** 계정을 모르면 내아이디.github.io 에서 읽는다 */
export const accountOf = ({ account, blog = "" }: Memo) => account || /^https:\/\/([\w-]+)\.github\.io(?:\/|$)/i.exec(blog)?.[1];
export const accountUrl = (account: string) => `https://api.github.com/users/${account}`;

export function loadMemo(): Memo {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE) ?? "{}");
    if (typeof saved !== "object" || !saved) return {};
    return Object.fromEntries(Object.entries(saved).filter(([key, value]) => [...MEMO_FIELDS, "account"].includes(key as MemoField) && typeof value === "string"));
  } catch {
    return {};
  }
}

/** 저장할 수 없는 브라우저에서는 이 화면을 떠날 때까지만 남는다 */
export function saveMemo(memo: Memo) {
  try {
    if (Object.values(memo).some(Boolean)) localStorage.setItem(STORAGE, JSON.stringify(memo));
    else localStorage.removeItem(STORAGE);
  } catch {}
}
