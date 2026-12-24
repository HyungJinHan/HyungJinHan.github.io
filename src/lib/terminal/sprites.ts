/** 게임에 나오는 픽셀 그림. 글자 하나가 한 칸이고 색은 COLORS 에서 찾는다 */
export type Sprite = readonly string[];

const COLORS: Record<string, string> = {
  o: "#20382c",
  G: "#3f9a5f",
  L: "#86d07a",
  g: "#b4e48c",
  b: "#f0cf7e",
  k: "#20382c",
  w: "#fbf7f2",
  p: "#ff9aa4",
  O: "#4a4458",
  d: "#8a8f98",
  s: "#7cc7ee",
};

const TURTLE_TOP = [
  "......oooooo.........",
  "....ooGGGGGGoo.......",
  "...oGGLLGGLLGGo.oooo.",
];
const TURTLE_FACE = [
  "..oGGLLLLGGLLGGoggggo",
  "..oGGLLLLGGGGGGogwkgo",
  "..oGGGLLGGLLGGGogkkgo",
];
const TURTLE_HURT_FACE = [
  "..oGGLLLLGGLLGGokgkgo",
  "..oGGLLLLGGGGGGogkggo",
  "..oGGGLLGGLLGGGokgkgo",
];
/** 눈을 감고 땀을 흘린다 */
const TURTLE_TIRED_TOP = [
  "...............s.....",
  "..............sss....",
  "..............sss....",
  ".....................",
];
const TURTLE_TIRED_FACE = [
  "..oGGLLLLGGLLGGoggggo",
  "..oGGLLLLGGGGGGoggggo",
  "..oGGGLLGGLLGGGogkkgo",
  "..oLGGGGGLLLLGGoppggo",
];
const TURTLE_BELLY = [
  "..oLGGGGGLLLLGGopgggo",
  ".oobbbbbbbbbbbbogggo.",
  "oggobbbbbbbbbbbggoo..",
];

const RABBIT_BODY = [
  ".......OO.OO.....",
  "......OwpOwpO....",
  "......OwpOwpO....",
  "......OwpOwpO....",
  "......OwwwwwwO...",
  "..OOOOOwwwwwwwO..",
  ".OwwwwwwwwwOwwO..",
  ".OwwwwwwwwwOwwO..",
  "OwwwwwwwwwpwwwO..",
  "OwwwwwwwwwwwwO...",
  ".OwwwwwwwwwOO....",
];

export const TURTLE = {
  still: [
    ...TURTLE_TOP,
    ...TURTLE_FACE,
    ...TURTLE_BELLY,
    ".oogggoooooogggo.....",
    "...oggo....oggo......",
    "....oo......oo.......",
  ],
  stroke: [
    ...TURTLE_TOP,
    ...TURTLE_FACE,
    ...TURTLE_BELLY,
    ".ooggooooooggggoo....",
    "..oo......ooggggo....",
    "............oooo.....",
  ],
  hurt: [
    ...TURTLE_TOP,
    ...TURTLE_HURT_FACE,
    ...TURTLE_BELLY,
    ".oogoooooooooggo.....",
    "...oo........oo......",
    ".....................",
  ],
  tired: [
    ...TURTLE_TIRED_TOP,
    ...TURTLE_TOP,
    ...TURTLE_TIRED_FACE,
    ...TURTLE_BELLY.slice(1),
    ".oogoooooooooggo.....",
    "...oo........oo......",
  ],
} satisfies Record<string, Sprite>;

export const RABBIT = {
  still: [
    ...RABBIT_BODY,
    "..OwwOOOOwwO.....",
    "...OO....OO......",
  ],
  run: [
    ...RABBIT_BODY,
    ".OwwOO..OOwwO....",
    "..OO......OO.....",
  ],
} satisfies Record<string, Sprite>;

export const FLAG: Sprite = [
  "dOOwwOOww",
  "dOOwwOOww",
  "dwwOOwwOO",
  "dwwOOwwOO",
  "dOOwwOOww",
  "dOOwwOOww",
  "d........",
  "d........",
  "d........",
  "d........",
  "d........",
  "d........",
];

export type Pixels = { x: number; y: number; width: number; color: string };

/** 가로로 이어진 같은 색은 한 번에 칠한다 */
export const pixelsOf = (sprite: Sprite): Pixels[] =>
  sprite.flatMap((row, y) =>
    Array.from(row.matchAll(/([^.])\1*/g), ({ 0: run, 1: key, index: x }) => ({ x, y, width: run.length, color: COLORS[key] })),
  );
