"use client";

import dynamic from "next/dynamic";

/** 값을 넣는 칸이 있는 글에서만 받는다. 브라우저에 저장한 값을 읽어 미리 만들어 둘 수 없다 */
export const ConnectMemo = dynamic(() => import("./connect-memo"), { ssr: false });
export const PostMemo = dynamic(() => import("./post-memo"), { ssr: false });
