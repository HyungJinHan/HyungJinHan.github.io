const LAST_EMOJI = /^(.*?)\s*(\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier}|\u200D\p{Extended_Pictographic})*)$/u;

/** 제목과 그 끝에 붙은 이모지를 나눈다 */
export const splitEmoji = (text: string) => {
  const [, name = text, emoji] = LAST_EMOJI.exec(text) ?? [];
  return { name, emoji };
};

/** 움직이는 이모지 그림의 주소 */
export const emojiUrl = (emoji: string, type: "webp" | "gif") => {
  const code = Array.from(emoji, (character) => character.codePointAt(0)!.toString(16)).join("_");
  return `https://fonts.gstatic.com/s/e/notoemoji/latest/${code}/512.${type}`;
};

const HEADING = /(<h([2-5])\b[^>]*>)(.*?)(<\/h\2>)/g;

/** HTML 에 있는 제목 끝의 이모지를 움직이는 그림으로 바꾼다 */
export const animateHeadings = (html: string) =>
  html.replace(HEADING, (heading, open: string, _level, text: string, close: string) => {
    const { name, emoji } = splitEmoji(text);
    if (!emoji) return heading;
    const picture = `<picture><source srcset="${emojiUrl(emoji, "webp")}" type="image/webp" /><img src="${emojiUrl(emoji, "gif")}" alt="${emoji}" width="20" height="20" data-emoji /></picture>`;
    // 이모지가 빠진 자리에 남은 빼기표를 주소에서 뗀다
    return `${open.replace(/-\uFE0F?(?=")/, "")}${name}\u00a0\u00a0${picture}${close}`;
  });
