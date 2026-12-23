/** Ruby StringScanner 처럼 위치를 옮겨 가며 읽는다. 정규식은 모두 현재 위치에서 시작해야 맞는다. */
export class Scanner {
  pos = 0;
  /** 마지막으로 맞은 결과 — m[0] 이 전체, m[1]… 이 묶음 */
  m: RegExpMatchArray | null = null;

  private counted = { pos: 0, line: 0 };

  constructor(
    readonly src: string,
    /** 첫 줄이 원문의 몇 번째 줄인지 */
    private readonly firstLine = 1,
  ) {}

  /** 지금 위치가 원문의 몇 번째 줄인지 */
  get line() {
    let { pos, line } = this.pos < this.counted.pos ? { pos: 0, line: 0 } : this.counted;
    for (let at = this.src.indexOf("\n", pos); at !== -1 && at < this.pos; at = this.src.indexOf("\n", at + 1)) line++;
    pos = this.pos;
    this.counted = { pos, line };
    return this.firstLine + line;
  }

  get eos() {
    return this.pos >= this.src.length;
  }

  private run(re: RegExp, sticky: boolean) {
    const cached = compile(re, sticky ? "y" : "g");
    cached.lastIndex = this.pos;
    return cached.exec(this.src);
  }

  /** 맞는지만 본다(위치는 그대로) */
  match(re: RegExp) {
    this.m = this.run(re, true);
    return this.m !== null;
  }

  /** 맞으면 그만큼 나아가고 읽은 글자를 준다 */
  scan(re: RegExp): string | null {
    if (!this.match(re)) return null;
    this.pos += this.m![0].length;
    return this.m![0];
  }

  /** 처음 맞는 곳의 끝까지 읽는다 */
  scanUntil(re: RegExp): string | null {
    const found = this.run(re, false);
    if (!found) return null;
    this.m = found;
    const end = found.index! + found[0].length;
    const text = this.src.slice(this.pos, end);
    this.pos = end;
    return text;
  }

  /** 처음 맞는 곳 바로 앞까지 읽는다 */
  scanBefore(re: RegExp): string | null {
    const found = this.run(re, false);
    if (!found) return null;
    const text = this.src.slice(this.pos, found.index);
    this.pos = found.index!;
    return text;
  }

  skipMatched() {
    this.pos += this.m![0].length;
  }

  getch() {
    const ch = String.fromCodePoint(this.src.codePointAt(this.pos)!);
    this.pos += ch.length;
    return ch;
  }

  rest() {
    return this.src.slice(this.pos);
  }

  terminate() {
    this.pos = this.src.length;
  }
}

const cache = new WeakMap<RegExp, Record<string, RegExp>>();

function compile(re: RegExp, flag: "y" | "g") {
  let byFlag = cache.get(re);
  if (!byFlag) cache.set(re, (byFlag = {}));
  return (byFlag[flag] ??= new RegExp(re.source, re.flags.replace(/[gy]/g, "") + flag));
}
