import { splitEmoji } from "@/lib/emoji";
import { AnimatedEmoji } from "./animated-emoji";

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
