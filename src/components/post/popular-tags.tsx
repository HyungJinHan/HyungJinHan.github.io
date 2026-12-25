"use client";

import { useTranslation } from "react-i18next";
import { useShell } from "@/components/editor/shell-context";
import { TagLink } from "./tag-link";

export function PopularTags() {
  const { t } = useTranslation();
  const { popularTags } = useShell();
  if (!popularTags.length) return null;
  return (
    <section>
      <h2 className="mb-3.5 text-[13px] font-bold text-heading">{t("인기 태그")}</h2>
      <div className="flex flex-wrap gap-x-1.5 gap-y-2">
        {popularTags.map((name) => (
          <TagLink key={name} name={name} />
        ))}
      </div>
    </section>
  );
}
