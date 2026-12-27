import { afterEach, beforeEach, expect, test, vi } from "vitest";

const store = new Map<string, string>();
beforeEach(() => {
  vi.resetModules();
  store.clear();
  vi.stubGlobal("localStorage", { getItem: (key: string) => store.get(key) ?? null, setItem: (key: string, value: string) => store.set(key, value) });
  vi.stubGlobal("document", { documentElement: { style: { setProperty: () => {} } } });
});
afterEach(() => vi.unstubAllGlobals());

test("끌어서 바꾼 높이를 기억하고, 많이 내리면 닫는다", async () => {
  const { openTerminal, resizeTerminal, readTerminalHeight } = await import("./use-terminal");
  openTerminal();
  expect(readTerminalHeight()).toBe(340);
  resizeTerminal(90);
  expect(readTerminalHeight()).toBe(120);
  resizeTerminal(400.4);
  expect(readTerminalHeight()).toBe(400);
  resizeTerminal(40);
  expect(readTerminalHeight()).toBe(0);
  vi.resetModules();
  const next = await import("./use-terminal");
  next.openTerminal();
  expect(next.readTerminalHeight()).toBe(400);
});
