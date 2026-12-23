import { GATE_WIDTH, gapOf, speedOf, TURTLE_X, type Size, type Swim } from "@/lib/terminal/swim";

const PAIRS = ["{}", "()", "[]", "<>"];
const PAIR_COLORS = ["--folder", "--link", "--syntax-string", "--hash"];
const RIPPLE_TIME = 0.35;
/** 상자의 모서리가 화면 밖으로 나가게 한다 */
const OUTSIDE = 8;

/** x · y 는 화면에 대한 비율 */
type Bubble = { x: number; y: number; radius: number };
export const newBubbles = (): Bubble[] =>
  Array.from({ length: 16 }, () => ({ x: Math.random(), y: Math.random(), radius: 1 + Math.random() * 2.5 }));

export function drawSwim(canvas: HTMLCanvasElement, size: Size, swim: Swim, bubbles: Bubble[], seconds: number) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const scale = Math.max(2, devicePixelRatio);
  const [width, height] = [Math.round(size.width * scale), Math.round(size.height * scale)];
  if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
  context.setTransform(scale, 0, 0, scale, 0, 0);
  context.clearRect(0, 0, size.width, size.height);

  const style = getComputedStyle(canvas);
  drawBubbles(context, size, swim, bubbles, seconds, style.getPropertyValue("--text-dim"));
  for (const gate of swim.gates) {
    const kind = gate.id % PAIRS.length;
    context.strokeStyle = context.fillStyle = style.getPropertyValue(PAIR_COLORS[kind]);
    context.font = `700 26px ${style.fontFamily}`;
    const [open, close] = PAIRS[kind];
    const top = gate.center - gapOf(size) / 2;
    const bottom = gate.center + gapOf(size) / 2;
    drawPillar(context, gate.x, -OUTSIDE, top, open, top - 19);
    drawPillar(context, gate.x, bottom, size.height + OUTSIDE, close, bottom + 19);
  }
  drawTurtle(context, swim, style.getPropertyValue("--text-dim"));
}

function drawBubbles(context: CanvasRenderingContext2D, size: Size, swim: Swim, bubbles: Bubble[], seconds: number, color: string) {
  context.save();
  context.strokeStyle = color;
  context.globalAlpha = 0.45;
  for (const bubble of bubbles) {
    if (!swim.isOver) {
      bubble.x = (bubble.x - ((speedOf(swim) * 0.35 + 6) * seconds) / size.width + 1) % 1;
      bubble.y = (bubble.y - (9 * seconds) / size.height + 1) % 1;
    }
    circle(context, bubble.x * size.width, bubble.y * size.height, bubble.radius);
  }
  context.restore();
}

/** 괄호를 눕혀서 트인 쪽이 틈을 보게 한다 */
function drawPillar(context: CanvasRenderingContext2D, x: number, top: number, bottom: number, bracket: string, bracketY: number) {
  context.save();
  context.beginPath();
  context.roundRect(x - GATE_WIDTH / 2, top, GATE_WIDTH, bottom - top, 7);
  context.globalAlpha = 0.13;
  context.fill();
  context.globalAlpha = 0.9;
  context.lineWidth = 1.5;
  context.stroke();
  context.globalAlpha = 1;
  context.translate(x, bracketY);
  context.rotate(Math.PI / 2);
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(bracket, 0, 0);
  context.restore();
}

function drawTurtle(context: CanvasRenderingContext2D, { y, speedY, time, strokeAt, isOver }: Swim, rippleColor: string) {
  const ripple = strokeAt === null ? RIPPLE_TIME : time - strokeAt;
  context.save();
  if (ripple < RIPPLE_TIME && !isOver) {
    context.strokeStyle = rippleColor;
    context.globalAlpha = 1 - ripple / RIPPLE_TIME;
    for (const index of [0, 1, 2]) {
      circle(context, TURTLE_X - 20 - index * 7 - ripple * 30, y + 12 + index * 4 + ripple * 20, 2.5 - index * 0.5);
    }
    context.globalAlpha = 1;
  }
  context.translate(TURTLE_X, y);
  // 부딪히면 뒤집힌다
  context.rotate(isOver ? Math.PI : Math.max(-0.35, Math.min(0.5, speedY / 480)));
  context.scale(-1, 1);
  context.font = "28px sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText("🐢", 0, 1);
  context.restore();
}

function circle(context: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.stroke();
}
