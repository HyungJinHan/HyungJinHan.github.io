import type { KeyboardEventHandler } from "react";

/** 게임이 키를 받는 자리. 보이지 않지만 초점을 갖고 있어 페이지가 스크롤되거나 검색이 열리지 않는다 */
export const KeyInput = ({ label, onKeyDown }: { label: string; onKeyDown: KeyboardEventHandler }) => (
  <input
    autoFocus
    aria-label={label}
    autoComplete="off"
    autoCapitalize="off"
    spellCheck={false}
    value=""
    onChange={() => {}}
    onKeyDown={onKeyDown}
    className="absolute bottom-0 left-0 size-px opacity-0"
  />
);
