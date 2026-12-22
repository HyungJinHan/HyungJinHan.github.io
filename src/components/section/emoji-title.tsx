import { AnimatedEmoji } from "./animated-emoji";

const LAST_EMOJI = /^(.*?)\s*(\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier}|\u200D\p{Extended_Pictographic})*)$/u;

export const splitEmoji = (text: string) => {
  const [, name = text, emoji] = LAST_EMOJI.exec(text) ?? [];
  return { name, emoji };
};

/** 제목 끝의 이모지는 움직이는 그림으로 바꾼다 */
export function EmojiTitle({ text }: { text: string }) {
  const { name, emoji } = splitEmoji(text);
  return (
    <>
      <strong>{name}</strong>
      {emoji && (
        <>
          {"\u00a0\u00a0"}
          <AnimatedEmoji key={emoji} emoji={emoji} />
        </>
      )}
    </>
  );
}
