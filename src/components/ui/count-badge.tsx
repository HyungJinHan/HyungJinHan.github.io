/** 메뉴 버튼의 아이콘 위에 붙는 숫자. 버튼에 relative 가 있어야 한다 */
export const CountBadge = ({ count }: { count: number }) => (
  <span aria-hidden="true" className="absolute top-1.5 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[11px] leading-none text-white">
    {count}
  </span>
);
