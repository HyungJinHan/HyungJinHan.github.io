"use client";

import { Trans, useTranslation } from "react-i18next";
import { Key } from "@/components/ui/key";
import { useIsMac } from "@/hooks/use-is-mac";
import { keyName, SHORTCUTS } from "@/lib/admin/shortcuts";

export function ShortcutPane() {
  const { t } = useTranslation();
  const isMac = useIsMac();
  return (
    <div className="h-full overflow-y-auto px-6 pb-8">
      {SHORTCUTS.map(({ group, items }) => (
        <section key={group}>
          <h2 className="pt-[18px] pb-1.5 text-[13px] font-bold text-text-strong">{t(group)}</h2>
          <dl>
            {items.map(({ label, keys }) => (
              <div key={label} className="flex h-10 items-center justify-between border-t px-1.5 text-sm">
                <dt>{t(label)}</dt>
                <dd className="flex gap-1">
                  {keys.map((key) => (
                    <Key key={key}>{keyName(key, isMac)}</Key>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
      <p className="border-t px-1.5 pt-3.5 text-[13px] text-text-dim">
        <Trans i18nKey="Tab 으로 본문을 벗어나려면 <key>Esc</key> 를 먼저 누르세요." components={{ key: <Key /> }} />
      </p>
    </div>
  );
}
