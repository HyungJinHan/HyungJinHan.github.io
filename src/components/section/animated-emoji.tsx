"use client";

import { useEffect, useRef, useState } from "react";

const toUrl = (emoji: string, type: "webp" | "gif") => {
  const code = Array.from(emoji, (character) => character.codePointAt(0)!.toString(16)).join("_");
  return `https://fonts.gstatic.com/s/e/notoemoji/latest/${code}/512.${type}`;
};

/** 움직이는 이모지. 움직이는 그림이 없는 이모지는 글자 그대로 보인다 */
export function AnimatedEmoji({ emoji }: { emoji: string }) {
  const image = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    // 화면이 준비되기 전에 이미 받지 못했으면 onError 가 불리지 않는다
    if (image.current?.complete && !image.current.naturalWidth) setFailed(true);
  }, []);
  if (failed) return emoji;
  return (
    <picture>
      <source srcSet={toUrl(emoji, "webp")} type="image/webp" />
      <img ref={image} src={toUrl(emoji, "gif")} alt={emoji} width={20} height={20} className="inline" onError={() => setFailed(true)} />
    </picture>
  );
}
