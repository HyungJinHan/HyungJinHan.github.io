import { t } from "@/lib/i18n";

/** 토끼와 거북이. 거북이는 코드를 치는 만큼 가고, 토끼는 앞서 달리다 낮잠을 잔다 */
export const CODE = ["const turtle = { speed: 1 };", "while (!finish) turtle.walk();", "if (rabbit.nap) keepGoing();"];
const TEXT = CODE.join("");

const FIRST_RUN = 5000;
const NAP = 20_000;
const LAST_RUN = 4500;
const NAP_SPOT = 60;
/** 한 번 틀릴 때마다 토끼가 이만큼 일찍 깬다 */
const WAKE_EARLIER = 1500;

export type Race = {
  typed: number;
  mistakes: number;
  isWrong: boolean;
  /** 첫 글자를 친 때. 그 전에는 null */
  startedAt: number | null;
  elapsed: number;
  nap: number;
  winner: "turtle" | "rabbit" | null;
};

export const READY: Race = { typed: 0, mistakes: 0, isWrong: false, startedAt: null, elapsed: 0, nap: NAP, winner: null };

export const turtleAt = ({ typed }: Race) => (100 * typed) / TEXT.length;

export function rabbitAt({ startedAt, elapsed, nap }: Race) {
  if (startedAt === null) return 0;
  if (elapsed < FIRST_RUN) return (NAP_SPOT * elapsed) / FIRST_RUN;
  const awake = Math.max(0, elapsed - FIRST_RUN - nap);
  return Math.min(100, NAP_SPOT + ((100 - NAP_SPOT) * awake) / LAST_RUN);
}

export const isNapping = ({ startedAt, elapsed, nap }: Race) => startedAt !== null && elapsed >= FIRST_RUN && elapsed < FIRST_RUN + nap;

export function tick(race: Race, now: number): Race {
  if (race.startedAt === null || race.winner) return race;
  const next = { ...race, elapsed: now - race.startedAt };
  return rabbitAt(next) >= 100 ? { ...next, winner: "rabbit" } : next;
}

export function press(race: Race, key: string, now: number): Race {
  const current = tick({ ...race, startedAt: race.startedAt ?? now }, now);
  if (current.winner) return current;
  if (key !== TEXT[current.typed]) return { ...current, mistakes: current.mistakes + 1, isWrong: true, nap: shorten(current) };
  const typed = current.typed + 1;
  return { ...current, typed, isWrong: false, winner: typed === TEXT.length ? "turtle" : null };
}

/** 이미 잔 만큼은 줄지 않고, 깬 뒤에는 그대로다 */
const shorten = ({ elapsed, nap }: Race) => Math.min(nap, Math.max(0, nap - WAKE_EARLIER, elapsed - FIRST_RUN));

export const accuracy = ({ typed, mistakes }: Race) => (typed + mistakes ? Math.round((100 * typed) / (typed + mistakes)) : 100);
export const seconds = (time: number) => t("{{value}}초", { value: (time / 1000).toFixed(1) });
