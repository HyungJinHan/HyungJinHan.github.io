type Game = "race" | "swim";

export function readRecord(game: Game) {
  try {
    return Number(localStorage.getItem(`${game}-best`)) || null;
  } catch {
    return null;
  }
}

export function saveRecord(game: Game, value: number) {
  try {
    localStorage.setItem(`${game}-best`, String(value));
  } catch {
    // 저장할 수 없는 브라우저에서는 이번 기록만 보인다
  }
}
