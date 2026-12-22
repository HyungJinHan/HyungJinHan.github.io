/** 기다리는 동안 줄을 그으며 지나가는 거북이 */
export const Turtle = () => (
  <div aria-hidden="true">
    <div className="relative h-7 overflow-hidden border-b-2 border-guide">
      <div className="walk absolute inset-x-0 bottom-[3px]">
        <span className="block w-fit text-xl leading-none">🐢</span>
      </div>
    </div>
    <div className="walk-trail relative -mt-0.5 h-0.5 bg-accent" />
  </div>
);
