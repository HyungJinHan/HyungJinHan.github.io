"use client";

import { RadioGroup } from "radix-ui";
import { useTranslation } from "react-i18next";
import type { Pick } from "@/lib/update/merge";

type Option = { value: Pick; name: string; detail: string; lines?: string[] };
type ChoiceProps = { title: string; options: Option[]; value?: Pick; isLocked: boolean; onPick: (value: Pick) => void };

/** 같은 곳을 둘 다 고쳤을 때 어느 쪽을 쓸지 */
export const Choice = ({ title, options, value, isLocked, onPick }: ChoiceProps) => {
  const { t } = useTranslation();
  return (
    <section className="px-4 pb-6 break-keep lg:px-5">
      <h3 className="text-base font-bold text-text-strong lg:text-[15px]">{t("어느 쪽을 쓸까요?")}</h3>
      <p className="mt-1 mb-3.5 text-sm leading-relaxed">{title}</p>
      <RadioGroup.Root
        aria-label={title}
        value={value ?? ""}
        disabled={isLocked}
        onValueChange={(next) => onPick(next as Pick)}
        className="grid max-w-[860px] gap-3 lg:grid-cols-2"
      >
        {options.map(({ value, name, detail, lines }) => (
          <RadioGroup.Item
            key={value}
            value={value}
            className="group flex min-w-0 flex-col rounded-md border border-field-line text-left transition-colors not-disabled:hover:bg-hover data-[state=checked]:border-accent"
          >
            <span className="flex gap-2.5 px-3.5 py-3">
              <span aria-hidden="true" className="mt-1 flex size-4 shrink-0 items-center justify-center rounded-full border-[1.5px] border-text-dim group-data-[state=checked]:border-accent">
                <RadioGroup.Indicator className="size-2 rounded-full bg-accent" />
              </span>
              <span>
                <span className="block font-bold text-text-strong lg:text-[15px]">{name}</span>
                <span className="mt-0.5 block text-[13px] leading-relaxed text-text-dim">{detail}</span>
              </span>
            </span>
            {lines && (
              <span className="block w-full flex-1 border-t px-3.5 py-2.5 font-mono text-[13px] leading-[1.7] wrap-anywhere whitespace-pre-wrap text-code lg:text-sm lg:leading-[1.7]">
                {lines.some((line) => line.trim()) ? lines.join("\n") : <span className="font-sans text-text-dim">{t("줄이 없습니다")}</span>}
              </span>
            )}
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
    </section>
  );
};
