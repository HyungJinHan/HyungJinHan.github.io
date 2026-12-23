import { Avatar } from "./avatar";

/** 프로필 메뉴의 맨 위 */
export const MenuProfile = ({ name, detail }: { name: string; detail: string }) => (
  <div className="mb-1.5 flex items-center gap-3 border-b px-2.5 pt-2 pb-3">
    <Avatar className="size-11 border border-field-line" />
    <div className="text-[15px] lg:text-xs">
      <div className="text-[17px] font-bold text-text-strong lg:text-sm">{name}</div>
      <div className="text-text-dim">{detail}</div>
    </div>
  </div>
);
