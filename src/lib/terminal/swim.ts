/** 헤엄치는 거북이. 누를 때마다 떠오르고, 다가오는 괄호 사이를 지나간 수를 센다. 길이는 px, 시간은 초 */
export const GATE_WIDTH = 52;

const TURTLE_RADIUS = 10;
const GRAVITY = 640;
const MAX_FALL = 290;
const RISE = -215;
const FIRST_SPEED = 150;
const MAX_SPEED = 230;
const SPEED_UP = 3;
const GATE_DISTANCE = 250;
/** 이웃한 틈의 높이 차이. 비슷한 높이가 이어지지 않으면서, 떠올라 닿을 수 있을 만큼만 달라진다 */
const LEAST_SHIFT = 30;
const MOST_SHIFT = 90;
/** 모서리에 살짝 스친 것은 봐준다 */
const FORGIVENESS = 7;

export type Size = { width: number; height: number };
type Gate = { id: number; x: number; /** 틈의 가운데 */ center: number };
export type Swim = {
  y: number;
  speedY: number;
  time: number;
  /** 마지막으로 떠오른 때. 물결을 그린다 */
  strokeAt: number | null;
  gates: Gate[];
  score: number;
  isOver: boolean;
};

/** 거북이의 자리. 좁은 화면에서는 다가오는 괄호가 미리 보이게 왼쪽으로 옮긴다 */
export const turtleX = ({ width }: Size) => Math.min(150, width * 0.235);

export const gapOf = ({ height }: Size) => Math.min(108, height / 2);

function addGates(gates: Gate[], size: Size, random: () => number) {
  const all = [...gates];
  const margin = gapOf(size) / 2 + 18;
  for (;;) {
    const last = all.at(-1);
    const x = last ? last.x + GATE_DISTANCE : Math.max(Math.min(420, size.width + 40), size.width * 0.42);
    if (last && x > size.width + GATE_DISTANCE) return all;
    const center = nextCenter(last?.center ?? size.height / 2, margin, size.height - margin, random);
    all.push({ id: (last?.id ?? -1) + 1, x, center });
  }
}

/** 위나 아래로 옮긴다. 고른 쪽에 자리가 모자라면 반대쪽으로 간다 */
function nextCenter(from: number, top: number, bottom: number, random: () => number) {
  const rooms = random() < 0.5 ? [top - from, bottom - from] : [bottom - from, top - from];
  const room = rooms.find((space) => Math.abs(space) >= LEAST_SHIFT) ?? rooms[0];
  const most = Math.min(MOST_SHIFT, Math.abs(room));
  return from + Math.sign(room) * Math.min(most, LEAST_SHIFT + random() * (most - LEAST_SHIFT));
}

export const newSwim = (size: Size, random = Math.random): Swim => ({
  y: size.height / 2,
  speedY: 0,
  time: 0,
  strokeAt: null,
  gates: addGates([], size, random),
  score: 0,
  isOver: false,
});

export const stroke = (swim: Swim): Swim => (swim.isOver ? swim : { ...swim, speedY: RISE, strokeAt: swim.time });

export const speedOf = ({ strokeAt, score }: Swim) => (strokeAt === null ? 0 : Math.min(MAX_SPEED, FIRST_SPEED + score * SPEED_UP));

export function step(swim: Swim, seconds: number, size: Size, random = Math.random): Swim {
  if (swim.isOver) return swim;
  const time = swim.time + seconds;
  // 처음 누르기 전에는 제자리에 떠 있는다
  if (swim.strokeAt === null) return { ...swim, time, y: size.height / 2 + Math.sin(time * 2.4) * 5 };

  const fall = Math.min(MAX_FALL, swim.speedY + GRAVITY * seconds);
  const y = Math.max(TURTLE_RADIUS, swim.y + fall * seconds);
  const moved = swim.gates.map((gate) => ({ ...gate, x: gate.x - speedOf(swim) * seconds }));
  const passedX = turtleX(size) - TURTLE_RADIUS - GATE_WIDTH / 2;
  const passed = moved.filter((gate, index) => gate.x < passedX && swim.gates[index].x >= passedX).length;
  return {
    ...swim,
    time,
    y,
    speedY: y === TURTLE_RADIUS ? Math.max(0, fall) : fall,
    gates: addGates(moved.filter(({ x }) => x > -GATE_WIDTH), size, random),
    score: swim.score + passed,
    isOver: y > size.height - TURTLE_RADIUS || moved.some((gate) => hits(gate, y, size)),
  };
}

const hits = ({ x, center }: Gate, y: number, size: Size) =>
  Math.abs(x - turtleX(size)) < GATE_WIDTH / 2 + TURTLE_RADIUS && Math.abs(y - center) > gapOf(size) / 2 - FORGIVENESS;
