import { z } from "@/lib/zod";
import { CONFIG_FILE, configSchema, type BlogConfig } from "@/config/schema";
import { t } from "@/lib/i18n";

export function parseConfig(source: string): BlogConfig {
  try {
    return configSchema.parse(JSON.parse(source));
  } catch (error) {
    // 모르는 항목을 두고 고치면 그 항목이 사라진다
    const items = error instanceof z.ZodError ? error.issues.map(({ path }) => path.join(".")).filter(Boolean) : [];
    const message = t("설정 파일의 모양이 다릅니다. {{file}} 을 확인해 주세요.", { file: CONFIG_FILE });
    throw new Error(items.length ? `${message} (${items.join(", ")})` : message);
  }
}

type Section = "site" | "profile" | "images" | "features";
export type ConfigPatch = { [Name in Section]?: Partial<BlogConfig[Name]> };

/** 적은 항목만 바꾼다. 나머지와 항목의 순서는 그대로라 고친 줄만 달라진다 */
export function writeConfig(source: string, patch: ConfigPatch) {
  const config = parseConfig(source);
  const changed = (Object.keys(patch) as Section[]).map((name) => [name, { ...config[name], ...patch[name] }]);
  const original = JSON.parse(source);
  const next = { ...original, ...Object.fromEntries(changed) };
  return JSON.stringify(next) === JSON.stringify(original) ? source : `${JSON.stringify(next, null, 2)}\n`;
}
