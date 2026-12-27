"use client";

import { Popover } from "radix-ui";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { useIsDesktop } from "@/hooks/use-media";
import { findSame, firstChoice, toChoices, type NameCount } from "@/lib/admin/category-names";
import { FIELD } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { arrowMove, ChoicePanel, ChoicePopover, nextIndex } from "./choice-list";
import { ChoiceRow, NoChoice } from "./choice-row";

type CategoryFieldProps = {
  label: string;
  placeholder: string;
  /** 고를 것이 없을 때의 안내 */
  emptyText?: string;
  value: string;
  options: NameCount[];
  /** 비우는 항목도 보인다 */
  canClear?: boolean;
  /** 입력하는 동안의 글자 */
  onType: (text: string) => void;
  /** 고르거나 입력을 마친 이름. before 는 이 칸을 누르기 전의 이름 */
  onChoose: (name: string, before: string) => void;
};

/** 이미 있는 카테고리를 고르거나 새 이름을 입력한다. PC 는 칸 아래에, 휴대폰은 아래에서 올라오는 창에 목록을 연다 */
export const CategoryField = (props: CategoryFieldProps) => (useIsDesktop() ? <ComboBox {...props} /> : <PanelField {...props} />);

function ComboBox({ label, placeholder, emptyText, value, options, canClear = false, onType, onChoose }: CategoryFieldProps) {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);
  /** 입력하기 전에는 지금 값으로 좁히지 않고 모두 보인다 */
  const [isTyping, setIsTyping] = useState(false);
  const [active, setActive] = useState(-1);
  const before = useRef(value);
  const list = useRef<HTMLDivElement>(null);
  const choices = toChoices({ options, value, word: isTyping ? value : "", canClear });

  const open = () => {
    if (isOpen) return;
    setIsOpen(true);
    setActive(choices.findIndex(({ name, kind }) => kind === "used" && name === value));
  };
  const close = () => {
    setIsOpen(false);
    setIsTyping(false);
  };
  const choose = (name: string) => {
    if (name !== value || name !== before.current) onChoose(name, before.current);
    before.current = name;
    close();
  };
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return;
    const move = arrowMove(event);
    if (move) {
      event.preventDefault();
      if (!isOpen) return open();
      const next = nextIndex(active, move, choices.length);
      setActive(next);
      list.current?.children[next]?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter" && isOpen) choose(choices[active]?.name ?? findSame(options, value)?.name ?? value.trim());
  };

  const hasContent = choices.length > 0 || emptyText !== undefined;
  return (
    <Popover.Root open={isOpen && hasContent} onOpenChange={(next) => !next && close()}>
      <label className="mb-3.5 block min-w-0 flex-1 text-[13px] text-text-dim">
        {label}
        <Popover.Anchor asChild>
          <span className="relative mt-[5px] block">
            <input
              type="text"
              role="combobox"
              aria-expanded={isOpen && hasContent}
              aria-controls={id}
              aria-activedescendant={isOpen && choices[active] ? `${id}-${active}` : undefined}
              autoComplete="off"
              spellCheck={false}
              placeholder={placeholder}
              value={value}
              onFocus={() => {
                before.current = value;
              }}
              onClick={open}
              onChange={(event) => {
                onType(event.target.value);
                setIsTyping(true);
                setIsOpen(true);
                setActive(firstChoice(options, event.target.value));
              }}
              onKeyDown={handleKeyDown}
              onBlur={() => choose(findSame(options, value)?.name ?? value.trim())}
              className={cn(FIELD, "block pr-7")}
            />
            <Icon name="chevron" size={14} className="pointer-events-none absolute top-2.5 right-2 rotate-90" />
          </span>
        </Popover.Anchor>
      </label>
      <ChoicePopover className="max-h-[min(300px,var(--radix-popover-content-available-height))] w-(--radix-popover-trigger-width)">
        {choices.length > 0 ? (
          <div ref={list} id={id} role="listbox" aria-label={label}>
            {choices.map((choice, index) => (
              <ChoiceRow
                key={choice.kind + choice.name}
                id={`${id}-${index}`}
                choice={choice}
                isChosen={choice.kind === "used" && choice.name === value}
                isActive={index === active}
                onChoose={choose}
              />
            ))}
          </div>
        ) : (
          <NoChoice text={emptyText} />
        )}
      </ChoicePopover>
    </Popover.Root>
  );
}

function PanelField({ label, placeholder, emptyText, value, options, canClear = false, onChoose }: CategoryFieldProps) {
  const { t } = useTranslation();
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [word, setWord] = useState("");
  const choices = toChoices({ options, value, word, canClear });
  const choose = (name: string) => {
    if (name !== value) onChoose(name, value);
    setIsOpen(false);
  };
  const submit = () => {
    if (word.trim()) choose(findSame(options, word)?.name ?? word.trim());
  };
  return (
    <div className="mb-3.5 min-w-0 flex-1 text-[13px] text-text-dim">
      <span id={`${id}-label`}>{label}</span>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-labelledby={`${id}-label ${id}-value`}
        onClick={() => {
          setWord("");
          setIsOpen(true);
        }}
        className={cn(FIELD, "mt-[5px] flex items-center gap-1 text-left")}
      >
        <span id={`${id}-value`} className={cn("min-w-0 flex-1 truncate", !value && "text-text-dim")}>
          {value || placeholder}
        </span>
        <Icon name="chevron" size={14} className="shrink-0 rotate-90 text-text-dim" />
      </button>
      <ChoicePanel label={label} open={isOpen} onOpenChange={setIsOpen} word={word} onWord={setWord} onSubmit={submit}>
        {choices.length > 0 ? (
          <div role="listbox" aria-label={label}>
            {choices.map((choice) => (
              <ChoiceRow key={choice.kind + choice.name} choice={choice} isChosen={choice.kind === "used" && choice.name === value} onChoose={choose} />
            ))}
          </div>
        ) : (
          <NoChoice text={emptyText ?? t("아직 없습니다. 이름을 입력하면 새로 만듭니다.")} />
        )}
      </ChoicePanel>
    </div>
  );
}
