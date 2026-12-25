"use client";

import { useTranslation } from "react-i18next";
import { useCopied } from "@/hooks/use-copied";

export function CopyLink({ url }: { url: string }) {
  const { t } = useTranslation();
  const { copied, copy } = useCopied();
  return (
    <button type="button" onClick={() => copy(url)} aria-live="polite" className="hover:text-text-strong">
      {copied ? t("복사됨") : t("링크 복사")}
    </button>
  );
}
