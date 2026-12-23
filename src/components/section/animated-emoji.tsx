"use client";

import { useImageFailure } from "@/hooks/use-image-failure";
import { emojiUrl } from "@/lib/emoji";

/** 움직이는 이모지. 움직이는 그림이 없는 이모지는 글자 그대로 보인다 */
export function AnimatedEmoji({ emoji }: { emoji: string }) {
  const { failed, image } = useImageFailure();
  if (failed) return emoji;
  return (
    <picture>
      <source srcSet={emojiUrl(emoji, "webp")} type="image/webp" />
      <img {...image} src={emojiUrl(emoji, "gif")} alt={emoji} width={20} height={20} className="inline" />
    </picture>
  );
}
