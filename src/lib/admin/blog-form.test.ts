import { expect, test, vi } from "vitest";
import { CONFIG_FILE } from "@/config/schema";
import { SAMPLE_SOURCE } from "@/config/sample";
import { parseSettings, writeSettings, type BlogSettings } from "@/lib/blog-settings";
import { compareSettings, describeSettings, findMistakes, isSameForm, readComments, toForm, toSettings } from "./blog-form";
import { defaultMessage, toBlogChange } from "./changes";
import { configSha } from "./config-sha";
import { assertFresh, ConflictError, makePlan } from "./plan";

const SETTINGS: BlogSettings = { title: "내 블로그", description: "소개", shareImage: "", icon: "", languages: ["ko"], comments: null, viewCounter: false, adsenseClient: "", adBlockNotice: false, googleVerification: "", naverVerification: "" };
const SOURCE = writeSettings(SAMPLE_SOURCE, SETTINGS);
const COMMENTS = { repo: "my-id/my-id.github.io", repoId: "R_1", category: "Q&A", categoryId: "DIC_1" };
const SHARE = "/assets/img/blog/share-1.jpg";
const ICON = "/assets/img/blog/icon-1.png";
/** giscus.app 이 보여 주는 모양 */
const CODE = `<script src="https://giscus.app/client.js"
        data-repo="my-id/my-id.github.io"
        data-repo-id="R_1"
        data-category="Q&A"
        data-category-id="DIC_1"
        data-mapping="pathname"
        crossorigin="anonymous"
        async>
</script>`;
const form = toForm(SETTINGS);
const sha = await configSha("blog", SOURCE, "old");

test("설정 파일을 읽어 그대로 다시 쓴다", () => {
  expect(writeSettings(SAMPLE_SOURCE, parseSettings(SAMPLE_SOURCE))).toBe(SAMPLE_SOURCE);
  expect(() => parseSettings('{"title":"a"}')).toThrow(CONFIG_FILE);
  const settings = { ...SETTINGS, comments: COMMENTS, shareImage: "/assets/img/blog/share-1.jpg", icon: "/assets/img/blog/icon-1.png" };
  expect(toSettings(toForm(settings))).toEqual(settings);
});

test("giscus 코드에서 네 값을 골라내고, 비어 있는 것을 알려 준다", () => {
  expect(readComments(CODE)).toEqual({ comments: COMMENTS });
  const problem = (code: string) => findMistakes({ ...form, hasComments: true, commentCode: code }).commentCode;
  expect(problem(CODE)).toBeUndefined();
  expect(problem("")).toContain("붙여넣으세요");
  expect(problem("<p>안녕</p>")).toContain("giscus.app의 코드가 아닙니다");
  expect(problem(CODE.replace("my-id/my-id.github.io", "[ENTER REPO HERE]"))).toContain("저장소가 비어");
  expect(problem(CODE.replace("DIC_1", ""))).toContain("카테고리가 비어");
  expect(findMistakes({ ...form, hasComments: false, commentCode: "잘못" })).toEqual({});
});

test("애드센스 번호와 검색 확인 태그를 확인한다", () => {
  expect(findMistakes({ ...form, adsenseClient: "ca-pub-12345" }).adsenseClient).toBe("숫자가 16자리여야 합니다. 지금은 5자리입니다.");
  expect(findMistakes({ ...form, adsenseClient: "pub-1234567890123456" }).adsenseClient).toContain("ca-pub-");
  expect(findMistakes({ ...form, adsenseClient: " ca-pub-1234567890123456 " })).toEqual({});
  const read = (googleVerification: string) => toSettings({ ...form, googleVerification }).googleVerification;
  expect(read('<meta name="google-site-verification" content="ab_C-1" />')).toBe("ab_C-1");
  expect(read("ab_C-1")).toBe("ab_C-1");
  for (const wrong of ['<meta name="naver-site-verification" content="a" />', '<meta name="google-site-verification" />', "두 단어 입니다"]) {
    expect(findMistakes({ ...form, googleVerification: wrong })).toHaveProperty("googleVerification");
  }
  const readNaver = (naverVerification: string) => toSettings({ ...form, naverVerification }).naverVerification;
  expect(readNaver('<meta name="naver-site-verification" content="f67122" />')).toBe("f67122");
  expect(findMistakes({ ...form, naverVerification: '<meta name="google-site-verification" content="a" />' })).toHaveProperty("naverVerification");
  expect(describeSettings(SETTINGS, { ...SETTINGS, naverVerification: "f67122" })).toBe("feat: 네이버 검색 확인 켜기");
  expect(Object.keys(findMistakes({ ...form, title: " ", description: "" }))).toEqual(["title", "description"]);
});

test("광고 차단 안내는 애드센스 번호가 있을 때만 켜진다", () => {
  const on = { ...form, adBlockNotice: true };
  expect(toSettings(on).adBlockNotice).toBe(false);
  expect(isSameForm(form, on)).toBe(true);
  const ads = { ...on, adsenseClient: "ca-pub-1234567890123456" };
  expect(toSettings(ads).adBlockNotice).toBe(true);
  expect(describeSettings(SETTINGS, toSettings(ads))).toBe("feat: 광고, 광고 차단 안내 켜기");
  // 이 항목들이 없던 1.0.0 의 설정 파일
  const old = SOURCE.replace(/^ *"adBlockNotice".*\n/m, "").replace(/,\n *"naverVerification".*(?=\n)/, "");
  expect(old).not.toContain("naverVerification");
  expect(old).not.toBe(SOURCE);
  expect(parseSettings(old)).toEqual(SETTINGS);
});

test("꺼 둔 댓글의 코드만 남아 있으면 바뀐 것이 아니다", () => {
  expect(isSameForm(form, { ...form, commentCode: CODE })).toBe(true);
  expect(isSameForm(form, { ...form, hasComments: true })).toBe(false);
  // 띄어 쓰는 중에 저장한 것을 지우면 빈칸을 칠 수 없다
  expect(isSameForm(form, { ...form, title: "내 블로그 " })).toBe(false);
});

test("무엇이 바뀌는지 표와 커밋 메시지로 적는다", () => {
  const on: BlogSettings = { ...SETTINGS, languages: ["ko", "en"], comments: COMMENTS, viewCounter: true };
  expect(compareSettings(SETTINGS, on)).toEqual([
    { name: "화면 언어", before: "한국어", after: "한국어, English" },
    { name: "댓글", before: "꺼짐", after: "켜짐" },
    { name: "조회수", before: "꺼짐", after: "켜짐" },
  ]);
  expect(compareSettings(on, { ...on, comments: { ...COMMENTS, category: "General", categoryId: "DIC_2" } })).toEqual([
    { name: "댓글", before: "my-id/my-id.github.io · Q&A (DIC_1)", after: "my-id/my-id.github.io · General (DIC_2)" },
  ]);
  expect(describeSettings(SETTINGS, on)).toBe("feat: 영어 화면, 댓글, 조회수 켜기");
  expect(describeSettings(on, SETTINGS)).toBe("feat: 영어 화면, 댓글, 조회수 끄기");
  expect(describeSettings(on, { ...on, comments: null, title: "새 제목" })).toBe("feat: 댓글, 블로그 제목 바꾸기");
  expect(describeSettings(on, { ...on, languages: ["en", "ko"] })).toBe("feat: 화면 언어 바꾸기");
  expect(describeSettings(on, on)).toBe("feat: 블로그 설정 바꾸기");
});

test("설정 파일 하나만 올리고, 그 사이 바뀌었으면 멈춘다", async () => {
  vi.stubGlobal("fetch", async () => new Response(SOURCE));
  const [change] = toBlogChange({ id: "blog", sha, savedAt: 1, document: { ...form, viewCounter: true } }, sha);
  const plan = await makePlan(change, { files: [{ path: CONFIG_FILE, sha: "old" }], posts: [], photos: new Map() }, "t");
  vi.unstubAllGlobals();
  expect(plan.files).toEqual([{ path: CONFIG_FILE, content: writeSettings(SOURCE, { ...SETTINGS, viewCounter: true }) }]);
  expect(defaultMessage(change, plan.texts)).toBe("feat: 조회수 켜기");
  expect(() => assertFresh(change, plan, [{ path: CONFIG_FILE, sha: "old" }])).not.toThrow();
  expect(() => assertFresh(change, { ...plan, current: "new:new" }, [{ path: CONFIG_FILE, sha: "new" }])).toThrow(ConflictError);
});

test("공유 그림은 올린 것을 쓸 때만 적고, 고르지 않았으면 막는다", () => {
  const own = { ...form, hasOwnShare: true };
  expect(findMistakes(own)).toHaveProperty("shareImage");
  expect(findMistakes({ ...own, shareImage: SHARE })).toEqual({});
  // 자동으로 만들기로 돌아와도 고른 그림은 남겨 둔다
  expect(toSettings({ ...form, shareImage: SHARE }).shareImage).toBe("");
  expect(isSameForm(form, { ...form, shareImage: SHARE })).toBe(true);
  const after = toSettings({ ...own, shareImage: SHARE, icon: ICON });
  expect(compareSettings(SETTINGS, after)).toEqual([
    { name: "공유 그림", before: "자동으로 만들기", after: "share-1.jpg" },
    { name: "파비콘", before: "처음 아이콘", after: "icon-1.png" },
  ]);
  expect(describeSettings(SETTINGS, after)).toBe("feat: 공유 그림, 파비콘 바꾸기");
});

test("쓰는 그림만 함께 올리고, 이름이 겹치면 설정도 새 이름으로 적는다", async () => {
  const toPhoto = (path: string) => [path, { path, draft: "blog", blob: new Blob([path]), detail: "", savedAt: 1, url: "" }] as const;
  const photos = new Map([toPhoto(SHARE), toPhoto(ICON), toPhoto("/assets/img/blog/icon-9.png")]);
  vi.stubGlobal("fetch", async () => new Response(SOURCE));
  const [change] = toBlogChange({ id: "blog", sha, savedAt: 1, document: { ...form, hasOwnShare: true, shareImage: SHARE, icon: ICON } }, sha);
  const plan = await makePlan(change, { files: [{ path: CONFIG_FILE, sha: "old" }, { path: ICON.slice(1), sha: "taken" }], posts: [], photos }, "t");
  vi.unstubAllGlobals();
  expect(plan.files.map(({ path }) => path)).toEqual([CONFIG_FILE, "assets/img/blog/share-1.jpg", "assets/img/blog/icon-10.png"]);
  expect(parseSettings(plan.texts[0].after)).toMatchObject({ shareImage: SHARE, icon: "/assets/img/blog/icon-10.png" });
});

test("화면에서 고치지 않는 조회수의 예전 주소는 파일에 그대로 남는다", () => {
  const source = SOURCE.replace(/^( *)"viewCounter".*$/m, (line, space) => `${line}\n${space}"viewCounterUrl": "https://old.example.com",`);
  expect(parseSettings(source)).toEqual(SETTINGS);
  expect(writeSettings(source, { ...SETTINGS, viewCounter: true })).toContain('"viewCounterUrl": "https://old.example.com"');
});
