"use client";

import { useTranslation } from "react-i18next";
import { SECTION_TITLE, type Release, type ReleaseItem } from "@/lib/releases";

/** 릴리스 하나의 내용. 설명 사이트와 글 관리가 함께 쓴다 */
export const ReleaseSections = ({ release: { intro, sections } }: { release: Release }) => {
  const { t } = useTranslation();
  return (
    <div className="text-base leading-[1.75] break-keep lg:text-[15px]">
      {intro && <p className="mt-2">{t(intro)}</p>}
      {sections.map(({ kind, items }) => (
        <section key={kind}>
          <h3 className="mt-3.5 mb-1.5 font-bold text-text-strong">{t(SECTION_TITLE[kind])}</h3>
          <ReleaseItems items={items} />
        </section>
      ))}
    </div>
  );
};

export const ReleaseItems = ({ items }: { items: ReleaseItem[] }) => {
  const { t } = useTranslation();
  return (
    <ul className="list-disc pl-5">
      {items.map(({ title, text }) => (
        <li key={text} className="py-0.5">
          {title && <b className="text-text-strong">{t(title)}:</b>} {t(text)}
        </li>
      ))}
    </ul>
  );
};
