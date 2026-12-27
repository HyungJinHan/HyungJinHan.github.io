import type { CSSProperties } from "react";

const COLORS = ["keyword", "string", "number", "function"].map((name) => `var(--syntax-${name})`).concat("var(--hash)");
const SHAPES = [
  [5, 11],
  [7, 7],
  [4, 13],
  [6, 9],
];

/** 그릴 때마다 같은 모양이 나오게, 정해진 수에서 고른 0 이상 1 미만의 값 */
const noise = (index: number, salt: number) => {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
  return value - Math.floor(value);
};

/** 알림의 위쪽 두 모서리에서 터지는 조각. 거리는 1 을 가장 먼 곳으로 두고, 몇 px 인지는 motion.css 에서 화면 크기에 맞춘다 */
const PIECES = Array.from({ length: 60 }, (_, index) => {
  const angle = (noise(index, 1) - 0.5) * 2.5;
  const distance = 0.3 + noise(index, 2) * 0.7;
  const [width, height] = SHAPES[Math.floor(noise(index, 3) * SHAPES.length)];
  return {
    "--side": index % 2 ? 1 : -1,
    "--out": (Math.cos(angle) * distance).toFixed(3),
    "--down": (Math.sin(angle) * distance).toFixed(3),
    "--fall": `${Math.round(60 + noise(index, 4) * 90)}px`,
    "--turn": `${Math.round((noise(index, 5) - 0.5) * 1440)}deg`,
    left: index % 2 ? "100%" : 0,
    width,
    height,
    borderRadius: width === height ? "50%" : 1,
    background: COLORS[Math.floor(noise(index, 6) * COLORS.length)],
    animationDelay: `${(0.2 + noise(index, 7) * 0.16).toFixed(2)}s`,
    animationDuration: `${(1.3 + noise(index, 8) * 0.6).toFixed(2)}s`,
  } as CSSProperties;
});

/** 모두 떨어질 때까지 걸리는 시간 (ms) */
export const CONFETTI_TIME = 2400;

/** 알림이 화면 구석에 있어 위쪽과 안쪽으로 한 번 터진다. 움직임을 줄인 기기에서는 나오지 않는다 */
export const Confetti = () => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 motion-reduce:hidden">
    {PIECES.map((style, index) => (
      <span key={index} className="confetti" style={style} />
    ))}
  </div>
);
