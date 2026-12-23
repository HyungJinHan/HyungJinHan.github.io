const LIGHTS = ["bg-[#ff5f57]", "bg-[#febc2e]", "bg-[#28c840]"];
const SHAPES = ["M.5 5.5h10", "M.5.5h10v10H.5z", "M.5.5l10 10M10.5.5l-10 10"];

/** 창 버튼 모양의 장식. 맥은 왼쪽 신호등, 윈도우와 리눅스는 오른쪽 최소화 · 최대화 · 닫기다. 둘 다 그려 두고 CSS 로 골라 깜빡이지 않는다 */
export const WindowButtons = () => (
  <>
    <div aria-hidden="true" className="absolute left-3.5 hidden gap-2 mac:flex">
      {LIGHTS.map((color) => (
        <span key={color} className={`size-3 rounded-full ${color}`} />
      ))}
    </div>
    <div aria-hidden="true" className="absolute inset-y-0 right-0 flex text-text mac:hidden">
      {SHAPES.map((shape) => (
        <span key={shape} className="flex w-[46px] items-center justify-center">
          <svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="currentColor">
            <path d={shape} />
          </svg>
        </span>
      ))}
    </div>
  </>
);
