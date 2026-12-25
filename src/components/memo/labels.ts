import type { MemoField } from "@/lib/connect-memo";

export const LABEL: Record<MemoField, string> = { blog: "블로그 주소", server: "로그인 서버 주소", clientId: "Client ID", number: "내 GitHub 번호" };
export const EXAMPLE: Record<MemoField, string> = { blog: "https://", server: "https://", clientId: "Iv", number: "" };
