import { z } from "@/lib/zod";
import { configSchema, type BlogConfig } from "./schema";

const TYPES: Record<string, string> = { string: "따옴표로 감싼 글자로", boolean: "true 나 false 로", array: "[ ] 목록으로", object: "{ } 묶음으로", int: "숫자로", number: "숫자로" };

function describe(issue: z.core.$ZodIssue, value: unknown) {
  if (issue.code === "unrecognized_keys") return `없는 항목이 있습니다. 철자를 확인해 주세요. (${issue.keys.join(", ")})`;
  if (issue.code === "invalid_type") return value === undefined ? "항목이 빠졌습니다. 쓰지 않더라도 지우지 말고 비워 두세요." : `${TYPES[issue.expected] ?? issue.expected} 적어 주세요.`;
  if (issue.code === "invalid_value") return `${issue.values.join(", ")} 가운데에서 골라 주세요.`;
  if (issue.code === "too_small") return "하나 이상이어야 합니다.";
  return issue.message;
}

const read = (data: unknown, path: PropertyKey[]) => path.reduce<unknown>((value, key) => (value as Record<PropertyKey, unknown> | undefined)?.[key], data);

/** 모양은 맞지만 이대로는 블로그를 만들 수 없는 것 */
function checkValues({ site, profile, images, features, admin }: BlogConfig, hasFile: (path: string) => boolean) {
  const isWeb = (url: string) => /^https?:\/\/[^\s/]/.test(url) && URL.canParse(url);
  const problems: [path: string, isWrong: boolean, problem: string][] = [
    ["site.title", !site.title.trim(), "비워 둘 수 없습니다."],
    ["site.url", site.url !== "" && !isWeb(site.url), "https:// 부터 적어 주세요."],
    ["site.languages", new Set(site.languages).size < site.languages.length, "같은 언어를 두 번 적었습니다."],
    ["profile.name", !profile.name.trim(), "비워 둘 수 없습니다."],
    ...profile.links.map(({ url }, index): [string, boolean, string] => [`profile.links[${index}].url`, !isWeb(url), "https:// 부터 적어 주세요."]),
    ...Object.entries(images).map(([name, path]): [string, boolean, string] => [
      `images.${name}`,
      path !== "" && !(path.startsWith("/assets/") && hasFile(path.slice(1))),
      `${path} 파일이 없습니다. assets/img 폴더에 넣고 /assets/img/ 부터 적어 주세요.`,
    ]),
    ["features.viewCounterUrl", Boolean(features.viewCounterUrl) && !isWeb(features.viewCounterUrl!), "https:// 부터 적어 주세요."],
    ["features.adsenseClient", !/^(ca-pub-\d{16})?$/.test(features.adsenseClient), "ca-pub- 뒤에 숫자 16자리를 적어 주세요."],
    ["admin", !admin.loginServer.trim() !== !admin.clientId.trim(), "loginServer 와 clientId 를 둘 다 적거나 둘 다 비워 주세요."],
  ];
  return problems.flatMap(([path, isWrong, problem]) => (isWrong ? [`${path}: ${problem}`] : []));
}

/** 설정 파일에서 고쳐야 할 곳. «어느 항목: 어떻게» 로 적는다 */
export function findConfigProblems(source: string, hasFile: (path: string) => boolean): string[] {
  let data: unknown;
  try {
    data = JSON.parse(source);
  } catch (error) {
    return [`JSON 으로 읽을 수 없습니다. 쉼표나 따옴표가 빠지지 않았는지 확인해 주세요. (${(error as Error).message})`];
  }
  const { data: config, error } = configSchema.safeParse(data);
  if (config) return checkValues(config, hasFile);
  return error.issues.map((issue) => {
    const path = issue.path.map((key, index) => (typeof key === "number" ? `[${key}]` : `${index ? "." : ""}${String(key)}`)).join("");
    return `${path ? `${path}: ` : ""}${describe(issue, read(data, issue.path))}`;
  });
}
