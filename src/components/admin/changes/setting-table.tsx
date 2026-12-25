import { useTranslation } from "react-i18next";
import { compareSettings } from "@/lib/admin/blog-form";
import type { BlogSettings } from "@/lib/blog-settings";
import { cn } from "@/lib/utils";

const CELL = "py-2.5 pr-3.5 text-left align-top wrap-anywhere";

type SettingTableProps = { before: BlogSettings; after: BlogSettings };

/** 설정은 코드로 보이지 않고, 무엇이 어떻게 바뀌는지 표로 보인다 */
export function SettingTable({ before, after }: SettingTableProps) {
  const { t } = useTranslation();
  const rows = compareSettings(before, after);
  if (!rows.length) return <p className="px-4 text-sm text-text-dim lg:px-5">{t("달라진 부분이 없습니다.")}</p>;
  return (
    <div className="px-4 lg:px-5">
      <table className="w-full max-w-[640px] table-fixed text-[15px] leading-normal break-keep lg:text-sm">
        <thead className="text-[13px] text-text-dim">
          <tr>
            {[t("설정"), t("지금"), t("적용하면")].map((name) => (
              <th key={name} scope="col" className={cn(CELL, "pt-0 font-normal")}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name} className="border-t">
              <th scope="row" className={cn(CELL, "font-normal text-text-strong")}>
                {row.name}
              </th>
              <td className={cn(CELL, "text-text-dim")}>{row.before}</td>
              <td className={cn(CELL, "text-code")}>{row.after}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
