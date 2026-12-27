import { z } from "zod";

/**
 * zod 는 빠르게 하려고 코드를 만들어 실행하는데, 글 관리 화면은 그것을 막아 두었다 (config/admin.ts).
 * 블로그 화면에서 글 관리로 옮겨 가도 막히지 않게, 틀을 하나라도 만들기 전에 끈다. 그래서 zod 는 늘 여기서 가져온다.
 */
z.config({ jitless: true });

export { z };
