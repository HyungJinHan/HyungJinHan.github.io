import { useEffect, useRef, useState } from "react";

/** 그림을 받지 못했는지 알려 준다. image 를 그 img 에 붙인다 */
export function useImageFailure() {
  const ref = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    // 화면이 준비되기 전에 이미 받지 못했으면 onError 가 불리지 않는다
    if (ref.current?.complete && !ref.current.naturalWidth) setFailed(true);
  }, []);
  return { failed, image: { ref, onError: () => setFailed(true) } };
}
