const HOST = /^(?:www\.|m\.)?(?:youtube\.com|youtube-nocookie\.com|youtu\.be)$/;
const ID = /^[\w-]{11}$/;

/** 영상 주소에서 영상 ID 만 꺼낸다. 유튜브 주소가 아니면 null */
export function readYoutubeId(address: string) {
  const text = address.trim();
  const full = /^https?:\/\//.test(text) ? text : `https://${text}`;
  if (!URL.canParse(full)) return null;
  const url = new URL(full);
  if (!HOST.test(url.hostname)) return null;
  const parts = url.pathname.split("/").filter(Boolean);
  const id = url.searchParams.get("v") ?? (url.hostname === "youtu.be" ? parts[0] : parts[1]);
  return id && ID.test(id) ? id : null;
}

export const createVideo = (id: string) => `{% include embed/youtube.html id='${id}' %}`;
