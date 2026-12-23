import { pixelsOf, type Sprite } from "@/lib/terminal/sprites";

const PIXEL = 2;

export const PixelArt = ({ sprite, className }: { sprite: Sprite; className?: string }) => (
  <svg
    aria-hidden="true"
    viewBox={`0 0 ${sprite[0].length} ${sprite.length}`}
    width={sprite[0].length * PIXEL}
    height={sprite.length * PIXEL}
    shapeRendering="crispEdges"
    className={className}
  >
    {pixelsOf(sprite).map(({ x, y, width, color }) => (
      <rect key={`${x}-${y}`} x={x} y={y} width={width} height={1} fill={color} />
    ))}
  </svg>
);
