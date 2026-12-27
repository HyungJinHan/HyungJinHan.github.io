"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { Marked } from "@/components/ui/marked";
import { usePaged } from "@/components/ui/more";
import { useTerms } from "@/hooks/use-terms";
import { tagPath } from "@/lib/posts/paths";
import { findTerms } from "@/lib/posts/terms";
import { toWords } from "@/lib/search/match";
import { SIDE_PLACE, SideFrame } from "./side-frame";
import { SideEmpty, SideFilter, SideRow } from "./side-list";

export function SideTags() {
  const { t } = useTranslation();
  const tags = useTerms().filter(({ kind }) => kind === "tag");
  const [query, setQuery] = useState("");
  const words = toWords(query);
  const found = words.length ? findTerms(tags, words) : tags;
  const { shown, more } = usePaged(found, `side-tags:${words.join(" ")}`);
  return (
    <SideFrame title={t("태그")} className={SIDE_PLACE} head={<SideFilter label={t("태그 찾기")} value={query} onChange={setQuery} />}>
      <nav aria-label={t("태그")}>
        {shown.map(({ name, label, count }) => (
          <SideRow key={name} href={tagPath(name)} icon={<Icon name="tag" size={14} className="shrink-0 text-text-dim" />} count={count}>
            <Marked text={label} words={words} />
          </SideRow>
        ))}
      </nav>
      {more}
      {found.length === 0 && <SideEmpty>{words.length ? t("찾는 태그가 없습니다.") : t("아직 쓴 태그가 없습니다.")}</SideEmpty>}
    </SideFrame>
  );
}
