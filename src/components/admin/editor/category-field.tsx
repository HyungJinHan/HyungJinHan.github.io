"use client";

import { Popover } from "radix-ui";
import { useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { BottomPanel } from "@/components/ui/bottom-panel";
import { POPOVER } from "@/components/ui/menu";
import { useIsDesktop } from "@/hooks/use-media";
import { findSame, toChoices, type Choice, type NameCount } from "@/lib/admin/category-names";
import { cn } from "@/lib/utils";
import { FIELD } from "./field";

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
    const move = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (move) {
      event.preventDefault();
      if (!isOpen) return open();
      const next = active < 0 && move < 0 ? choices.length - 1 : (active + move + choices.length) % Math.max(choices.length, 1);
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
                setActive(event.target.value.trim() ? 0 : -1);
              }}
              onKeyDown={handleKeyDown}
              onBlur={() => choose(findSame(options, value)?.name ?? value.trim())}
              className={cn(FIELD, "block h-8 pr-7")}
            />
            <Icon name="chevron" size={14} className="pointer-events-none absolute top-[9px] right-2 rotate-90" />
          </span>
        </Popover.Anchor>
      </label>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={4}
          collisionPadding={8}
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          // 다른 곳을 누르면 입력칸이 초점을 잃으면서 닫힌다. 입력칸을 다시 누른 것은 바깥이 아니다
          onInteractOutside={(event) => event.preventDefault()}
          // 누르는 동안 입력칸이 초점을 잃으면 목록이 닫힌다
          onMouseDown={(event) => event.preventDefault()}
          className={cn(POPOVER, "max-h-[min(300px,var(--radix-popover-content-available-height))] w-(--radix-popover-trigger-width) overflow-y-auto p-[5px]")}
        >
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
            <Empty text={emptyText} />
          )}
        </Popover.Content>
      </Popover.Portal>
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
  const submit = (event: FormEvent) => {
    event.preventDefault();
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
        className={cn(FIELD, "mt-[5px] flex h-11 items-center gap-1 text-left")}
      >
        <span id={`${id}-value`} className={cn("min-w-0 flex-1 truncate", !value && "text-text-dim")}>
          {value || placeholder}
        </span>
        <Icon name="chevron" size={14} className="shrink-0 rotate-90 text-text-dim" />
      </button>
      <BottomPanel
        isEditor
        open={isOpen}
        onOpenChange={setIsOpen}
        title={label}
        height={420}
        closeBelow={200}
        tabs={[
          {
            label,
            content: (
              <>
                <form onSubmit={submit} className="shrink-0 px-4 pt-3 pb-2">
                  <input
                    type="text"
                    aria-label={t("찾거나 새 이름 입력")}
                    placeholder={t("찾거나 새 이름 입력")}
                    enterKeyHint="done"
                    autoComplete="off"
                    spellCheck={false}
                    value={word}
                    onChange={(event) => setWord(event.target.value)}
                    className={cn(FIELD, "h-11")}
                  />
                </form>
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[calc(12px+env(safe-area-inset-bottom))]">
                  {choices.length > 0 ? (
                    <div role="listbox" aria-label={label}>
                      {choices.map((choice) => (
                        <ChoiceRow key={choice.kind + choice.name} choice={choice} isChosen={choice.kind === "used" && choice.name === value} onChoose={choose} />
                      ))}
                    </div>
                  ) : (
                    <Empty text={emptyText ?? t("아직 없습니다. 이름을 입력하면 새로 만듭니다.")} />
                  )}
                </div>
              </>
            ),
          },
        ]}
      />
    </div>
  );
}

const Empty = ({ text }: { text?: string }) => <p className="px-2.5 py-2 text-sm leading-relaxed break-keep text-text-dim">{text}</p>;

type ChoiceRowProps = { id?: string; choice: Choice; isChosen: boolean; isActive?: boolean; onChoose: (name: string) => void };

function ChoiceRow({ id, choice: { name, count, kind }, isChosen, isActive = false, onChoose }: ChoiceRowProps) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      role="option"
      id={id}
      // PC 는 입력칸에서 화살표로 고른다
      tabIndex={id ? -1 : undefined}
      aria-selected={isChosen}
      data-active={isActive || undefined}
      onClick={() => onChoose(name)}
      className={cn(
        "flex h-11 w-full items-center gap-2 rounded px-2.5 text-left text-[15px] transition-colors hover:bg-hover active:bg-selected aria-selected:text-text-strong data-active:bg-selected lg:h-8 lg:text-sm",
        kind === "none" && "text-text-dim",
        kind === "new" && "text-link",
      )}
    >
      {kind === "new" && <Icon name="plus" size={14} className="shrink-0" />}
      <span className="min-w-0 flex-1 truncate">{kind === "none" ? t("없음") : kind === "new" ? t("«{{name}}» 새로 만들기", { name }) : name}</span>
      {isChosen && <Icon name="check" size={14} className="shrink-0 text-link" />}
      {count !== undefined && <span className="shrink-0 font-mono text-xs text-text-dim">{count}</span>}
    </button>
  );
}
