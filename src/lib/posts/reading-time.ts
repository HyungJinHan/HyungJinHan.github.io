const CJK = /[\p{Script=Han}\p{Script=Katakana}\p{Script=Hiragana}\p{Script=Hangul}]/gu;
const WORDS_PER_MINUTE = 180;

/** 한글 · 한자는 글자 수, 나머지는 낱말 수로 센다 (예전 블로그와 같은 계산) */
export function readingMinutes(html: string) {
  const text = html
    .replace(/<script[\s\S]*?<\/script>|<!--[\s\S]*?-->|<style[\s\S]*?<\/style>/g, "")
    .replace(/<[\s\S]*?>/g, "");
  const cjk = text.match(CJK)?.length ?? 0;
  const words = text.replace(CJK, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.floor((cjk + words) / WORDS_PER_MINUTE));
}
