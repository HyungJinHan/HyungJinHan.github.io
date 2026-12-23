import { PixelArt } from "@/components/terminal/pixel-art";
import { TURTLE } from "@/lib/terminal/sprites";

/** 기다리는 동안 줄을 그으며 지나가는 거북이. 두 그림을 번갈아 보여 걷는 것처럼 보인다 */
export const Turtle = () => (
  <div aria-hidden="true">
    <div className="relative h-7 overflow-hidden border-b-2 border-guide">
      <div className="walk absolute inset-x-0 bottom-0">
        <PixelArt sprite={TURTLE.still} className="walk-frame" />
        <PixelArt sprite={TURTLE.stroke} className="walk-frame absolute top-0 left-0" />
      </div>
    </div>
    <div className="walk-trail relative -mt-0.5 h-0.5 bg-accent" />
  </div>
);
