import { afterEach, beforeEach, expect, test, vi } from "vitest";

const store = new Map<string, string>();
beforeEach(() => {
  vi.resetModules();
  store.clear();
  vi.stubGlobal("localStorage", { getItem: (key: string) => store.get(key) ?? null, setItem: (key: string, value: string) => store.set(key, value) });
});
afterEach(() => vi.unstubAllGlobals());

test("끌어서 바꾼 높이를 기억하고, 많이 내리면 접는다", async () => {
  const { resizeProgress, readPanel } = await import("./use-progress-panel");
  expect(readPanel()).toEqual({ height: 230, isOpen: false });
  resizeProgress(400.4);
  expect(readPanel()).toEqual({ height: 400, isOpen: true });
  resizeProgress(90);
  expect(readPanel().height).toBe(120);
  resizeProgress(400);
  resizeProgress(40);
  expect(readPanel()).toEqual({ height: 400, isOpen: false });
  vi.resetModules();
  expect((await import("./use-progress-panel")).readPanel()).toEqual({ height: 400, isOpen: false });
});
