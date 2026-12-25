"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { buttonStyle } from "@/components/ui/button";
import { findSkills, skillName, skillsImage } from "@/lib/skills";
import { cn } from "@/lib/utils";
import { EditorDialog } from "./editor-dialog";
import { FIELD } from "./field";

/** 고치던 아이콘. 새로 넣을 때는 비어 있다 */
export type SkillRequest = { ids: string[]; isNew: boolean };

type SkillPickerProps = { request: SkillRequest; onSubmit: (ids: string[]) => void; onClose: () => void };
type SkillDialogProps = Omit<SkillPickerProps, "request"> & { request: SkillRequest | null; onClosed: () => void };

export const SkillDialog = ({ request, onClosed, ...props }: SkillDialogProps) => {
  const { t } = useTranslation();
  return (
    <EditorDialog open={request !== null} title={t("기술 아이콘")} className="lg:h-[620px]" onClose={props.onClose} onClosed={onClosed}>
      {request && <SkillPicker request={request} {...props} />}
    </EditorDialog>
  );
};

const SMALL = cn(buttonStyle("outline"), "h-11 px-3.5 text-base font-normal text-text lg:h-8 lg:px-3 lg:text-sm");

const SkillImage = ({ id, size }: { id: string; size: number }) => (
  <img src={skillsImage([id])} alt="" width={size} height={size} loading="lazy" decoding="async" className="shrink-0" />
);

function SkillPicker({ request, onSubmit, onClose }: SkillPickerProps) {
  const { t } = useTranslation();
  const [ids, setIds] = useState(request.ids);
  const [selected, setSelected] = useState<string>();
  const [query, setQuery] = useState("");
  const found = findSkills(query);
  const current = selected === undefined ? -1 : ids.indexOf(selected);
  const without = (id: string) => ids.filter((item) => item !== id);
  const move = (step: number) => setIds(without(ids[current]).toSpliced(current + step, 0, ids[current]));
  const toggle = (id: string) => {
    setSelected(undefined);
    setIds(ids.includes(id) ? without(id) : [...ids, id]);
  };
  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col px-4 pt-3.5 pb-2.5 lg:px-5 lg:pt-1 lg:pb-3">
        <p className="text-[13px] text-text-dim">{t("넣을 아이콘. 누르면 순서를 바꾸거나 뺄 수 있습니다")}</p>
        {ids.length ? (
          <div role="group" aria-label={t("넣을 아이콘")} className="mt-1.5 mb-2 -ml-1 flex max-h-[204px] shrink-0 flex-wrap gap-1 overflow-y-auto">
            {ids.map((id, index) => (
              <button
                key={id}
                type="button"
                aria-pressed={index === current}
                aria-label={skillName(id)}
                title={skillName(id)}
                onClick={() => setSelected(index === current ? undefined : id)}
                className="flex size-12 items-center justify-center rounded-xl border-2 border-transparent transition-colors hover:bg-hover aria-pressed:border-accent lg:size-11"
              >
                <SkillImage id={id} size={36} />
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-1.5 mb-2 flex h-12 items-center text-sm text-text-dim lg:h-11">{t("아래에서 골라 주세요.")}</p>
        )}
        {current >= 0 && (
          <div className="mb-2.5 flex animate-fade-in flex-wrap items-center gap-2">
            <span className="mr-1.5 text-base text-text-strong max-lg:w-full lg:text-sm">{skillName(ids[current])}</span>
            <button type="button" disabled={current === 0} onClick={() => move(-1)} className={SMALL}>
              {t("앞으로")}
            </button>
            <button type="button" disabled={current === ids.length - 1} onClick={() => move(1)} className={SMALL}>
              {t("뒤로")}
            </button>
            <button type="button" onClick={() => toggle(ids[current])} className={SMALL}>
              {t("빼기")}
            </button>
          </div>
        )}
        <input
          type="search"
          aria-label={t("아이콘 찾기")}
          placeholder={t("아이콘 찾기. 예: kotlin")}
          autoCapitalize="off"
          spellCheck={false}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className={cn(FIELD, "mt-1.5 mb-2 h-11 shrink-0 lg:h-8")}
        />
        <div role="group" aria-label={t("아이콘")} className="grid min-h-0 flex-1 grid-cols-2 content-start gap-0.5 overflow-y-auto lg:grid-cols-3">
          {found.map(({ id, name }) => (
            <button
              key={id}
              type="button"
              aria-pressed={ids.includes(id)}
              onClick={() => toggle(id)}
              className="group flex h-12 min-w-0 items-center gap-[9px] rounded px-2 text-left text-sm transition-colors hover:bg-hover aria-pressed:text-text-strong lg:h-10 lg:text-[13px]"
            >
              <SkillImage id={id} size={28} />
              <span className="flex-1 truncate">{name}</span>
              <Icon name="check" size={15} className="hidden shrink-0 text-syntax-string group-aria-pressed:block" />
            </button>
          ))}
          {!found.length && <p className="col-span-full px-3 py-7 text-center text-sm leading-relaxed text-text-dim">{t("skillicons.dev에 없는 아이콘입니다.")}</p>}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2 border-t px-4 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] max-lg:bg-shell lg:px-5 lg:py-3">
        <span role="status" className="flex-1 text-[13px] text-text-dim max-lg:hidden">
          {t("{{count}}개 골랐습니다", { count: ids.length })}
        </span>
        <button type="button" onClick={onClose} className={cn(buttonStyle("outline"), "max-lg:hidden")}>
          {t("취소")}
        </button>
        <button type="button" disabled={!ids.length} onClick={() => onSubmit(ids)} className={cn(buttonStyle(), "max-lg:flex-1")}>
          {request.isNew ? t("본문에 넣기") : t("적용")}
        </button>
      </div>
    </>
  );
}
