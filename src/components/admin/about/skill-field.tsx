"use client";

import { useState } from "react";
import { Icon } from "@/components/icons";
import type { ProfileSkills } from "@/lib/profile";
import { findSkills, skillName, skillsImage } from "@/lib/skills";
import { cn } from "@/lib/utils";
import { FIELD } from "../editor/field";
import { TextField } from "../editor/text-field";
import { SMALL } from "./style";

type SkillFieldProps = { label: string; value: ProfileSkills; onChange: (value: ProfileSkills) => void };

const SkillImage = ({ id, size }: { id: string; size: number }) => (
  <img src={skillsImage([id])} alt="" width={size} height={size} loading="lazy" decoding="async" className="shrink-0" />
);

/** 아이콘 한 묶음. 넣은 아이콘을 누르면 순서를 바꾸거나 뺀다 */
export function SkillField({ label, value, onChange }: SkillFieldProps) {
  const { title, icons } = value;
  const [selected, setSelected] = useState<string>();
  const [isOpen, setIsOpen] = useState(false);
  const current = selected === undefined ? -1 : icons.indexOf(selected);
  const setIcons = (next: string[]) => onChange({ title, icons: next });
  const without = (id: string) => icons.filter((icon) => icon !== id);
  const move = (step: number) => setIcons(without(icons[current]).toSpliced(current + step, 0, icons[current]));
  const toggle = (id: string) => {
    setSelected(undefined);
    setIcons(icons.includes(id) ? without(id) : [...icons, id]);
  };
  return (
    <div className="not-last:mb-6">
      <TextField label="제목" value={title} onValue={(next) => onChange({ title: next, icons })} />
      <div className="text-[13px] text-text-dim">{label}</div>
      <div role="group" aria-label={`${label}에 넣은 아이콘`} className="mt-1.5 mb-2 -ml-1 flex flex-wrap gap-1">
        {icons.map((id, index) => (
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
      {current >= 0 && (
        <div className="mb-3 flex animate-fade-in flex-wrap items-center gap-2">
          <span className="mr-1.5 text-base text-text-strong max-lg:w-full lg:text-sm">{skillName(icons[current])}</span>
          <button type="button" disabled={current === 0} onClick={() => move(-1)} className={SMALL}>
            앞으로
          </button>
          <button type="button" disabled={current === icons.length - 1} onClick={() => move(1)} className={SMALL}>
            뒤로
          </button>
          <button type="button" onClick={() => toggle(icons[current])} className={SMALL}>
            빼기
          </button>
        </div>
      )}
      <button type="button" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)} className={cn(SMALL, "px-3.5")}>
        <Icon name="plus" size={14} />
        아이콘 고르기
      </button>
      {isOpen && <SkillPicker label={label} icons={icons} onToggle={toggle} />}
    </div>
  );
}

function SkillPicker({ label, icons, onToggle }: { label: string; icons: string[]; onToggle: (id: string) => void }) {
  const [query, setQuery] = useState("");
  const found = findSkills(query);
  return (
    <div className="mt-2 animate-fade-in overflow-hidden rounded-md border border-field-line bg-widget">
      <div className="px-2.5 pt-2.5 pb-2">
        <input
          type="text"
          aria-label={`${label} 아이콘 찾기`}
          placeholder="아이콘 찾기. 예: kotlin"
          autoCapitalize="off"
          spellCheck={false}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className={cn(FIELD, "h-11 lg:h-8")}
        />
      </div>
      <div
        role="group"
        aria-label={`${label} 아이콘`}
        className="thin-scroll grid h-66 grid-cols-2 content-start gap-0.5 overflow-y-auto px-1.5 pb-1.5 lg:h-54 lg:grid-cols-3"
      >
        {found.map(({ id, name }) => (
          <button
            key={id}
            type="button"
            aria-pressed={icons.includes(id)}
            onClick={() => onToggle(id)}
            className="group flex h-12 min-w-0 items-center gap-[9px] rounded px-2 text-left text-sm transition-colors hover:bg-hover aria-pressed:text-text-strong lg:h-10 lg:text-[13px]"
          >
            <SkillImage id={id} size={28} />
            <span className="flex-1 truncate">{name}</span>
            <Icon name="check" size={15} className="hidden shrink-0 text-syntax-string group-aria-pressed:block" />
          </button>
        ))}
        {!found.length && (
          <p className="col-span-full px-3 py-7 text-center text-sm leading-relaxed text-text-dim">skillicons.dev에 없는 아이콘입니다.</p>
        )}
      </div>
    </div>
  );
}
