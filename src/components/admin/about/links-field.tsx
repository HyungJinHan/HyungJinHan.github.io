"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { LinkButtons } from "@/components/section/profile";
import { buttonStyle } from "@/components/ui/button";
import { SiteIcon } from "@/components/ui/site-icon";
import { findSite, readLinks, type SiteLink } from "@/lib/sites";
import { cn } from "@/lib/utils";
import { FIELD } from "../editor/field";

const FIELD_HEIGHT = "h-11 lg:h-8";

type LinksFieldProps = { links: SiteLink[]; onChange: (links: SiteLink[]) => void };

/** 이름과 주소를 한 줄씩 적는 링크 목록 */
export function LinksField({ links, onChange }: LinksFieldProps) {
  const { t } = useTranslation();
  const list = useRef<HTMLUListElement>(null);
  /** 줄을 더하거나 옮긴 다음 초점을 둘 곳. 앞의 것이 없으면 다음 것 */
  const focusNext = useRef<string[]>([]);
  useEffect(() => {
    const target = focusNext.current.map((selector) => list.current?.parentElement?.querySelector<HTMLElement>(selector)).find(Boolean);
    focusNext.current = [];
    target?.focus();
  }, [links]);

  const set = (index: number, change: Partial<SiteLink>) => onChange(links.with(index, { ...links[index], ...change }));
  const add = () => {
    focusNext.current = [`li:nth-child(${links.length + 1}) [type="url"]`];
    onChange([...links, { name: "", url: "" }]);
  };
  const move = (index: number, step: 1 | -1) => {
    const row = `li:nth-child(${index + step + 1})`;
    focusNext.current = [`${row} [data-step="${step}"]:not(:disabled)`, `${row} [data-step]:not(:disabled)`];
    onChange(links.toSpliced(index, 1).toSpliced(index + step, 0, links[index]));
  };
  const remove = (index: number) => {
    focusNext.current = [`li:nth-child(${index + 1}) [data-remove]`, `li:nth-child(${index}) [data-remove]`, "[data-add]"];
    onChange(links.toSpliced(index, 1));
  };

  const shown = readLinks(links);
  return (
    <div className="mb-5">
      <ul ref={list}>
        {links.map(({ name, url }, index) => {
          const site = findSite(url);
          const label = t("{{number}}번째 링크", { number: index + 1 });
          return (
            <li
              key={index}
              className="mb-2.5 grid grid-cols-[32px_1fr_auto] items-center gap-x-1 gap-y-2 rounded-md border p-2 lg:mb-2 lg:grid-cols-[28px_132px_1fr_auto] lg:gap-x-1.5 lg:rounded-none lg:border-0 lg:p-0"
            >
              <span className="flex justify-center text-text-dim">
                <SiteIcon icon={site?.icon} size={24} />
              </span>
              <input
                type="text"
                aria-label={t("{{label}} 이름", { label })}
                placeholder={site?.name ?? t("사이트 이름")}
                value={name}
                onChange={(event) => set(index, { name: event.target.value })}
                className={cn(FIELD, FIELD_HEIGHT)}
              />
              <input
                type="url"
                inputMode="url"
                autoCapitalize="off"
                spellCheck={false}
                aria-label={t("{{label}} 주소", { label })}
                placeholder="https://"
                value={url}
                onChange={(event) => set(index, { url: event.target.value })}
                className={cn(FIELD, FIELD_HEIGHT, "max-lg:order-last max-lg:col-span-full")}
              />
              <span className="flex">
                <RowButton label={t("{{label}} 위로", { label })} data-step={-1} disabled={index === 0} onClick={() => move(index, -1)}>
                  <Icon name="chevron" size={15} className="-rotate-90" />
                </RowButton>
                <RowButton label={t("{{label}} 아래로", { label })} data-step={1} disabled={index === links.length - 1} onClick={() => move(index, 1)}>
                  <Icon name="chevron" size={15} className="rotate-90" />
                </RowButton>
                <RowButton label={t("{{label}} 빼기", { label })} data-remove onClick={() => remove(index)}>
                  <Icon name="close" size={15} />
                </RowButton>
              </span>
            </li>
          );
        })}
      </ul>
      <button type="button" data-add onClick={add} className={cn(buttonStyle("outline"), FIELD_HEIGHT, "px-3.5 text-base font-normal text-text lg:text-sm")}>
        <Icon name="plus" size={14} />
        {t("링크 더하기")}
      </button>
      <div className="mt-[18px] rounded-md border border-dashed border-field-line p-3.5">
        <p className="mb-[9px] text-[13px] text-text-dim">{t("블로그에 나오는 모습")}</p>
        {shown.length ? (
          <div className="flex flex-wrap gap-2">
            <LinkButtons links={shown} />
          </div>
        ) : (
          <p className="text-sm text-text-dim">{t("주소를 적은 링크가 없어 버튼이 나오지 않습니다.")}</p>
        )}
      </div>
    </div>
  );
}

type RowButtonProps = { label: string; disabled?: boolean; onClick: () => void; children: ReactNode; "data-step"?: number; "data-remove"?: boolean };

const RowButton = ({ label, ...props }: RowButtonProps) => (
  <button
    type="button"
    aria-label={label}
    className="flex h-11 w-10 items-center justify-center rounded text-text-dim transition-colors not-disabled:hover:bg-hover not-disabled:hover:text-text-strong disabled:cursor-default disabled:opacity-30 lg:h-8 lg:w-7"
    {...props}
  />
);
