import { pixelsOf, type Sprite } from "@/lib/terminal/sprites";

export const PixelArt = ({ sprite, pixel = 2, className }: { sprite: Sprite; /** 한 칸의 크기 */ pixel?: number; className?: string }) => (
  <svg
    aria-hidden="true"
    viewBox={`0 0 ${sprite[0].length} ${sprite.length}`}
    width={sprite[0].length * pixel}
    height={sprite.length * pixel}
    shapeRendering="crispEdges"
    className={className}
  >
    {pixelsOf(sprite).map(({ x, y, width, color }) => (
      <rect key={`${x}-${y}`} x={x} y={y} width={width} height={1} fill={color} />
    ))}
  </svg>
);
