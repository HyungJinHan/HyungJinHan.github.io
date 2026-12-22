import { describe, expect, it, vi } from "vitest";
import { renderDiagram } from "./diagram";

describe("renderDiagram", () => {
  it("그래프를 SVG 로 바꾸고 색 표시를 남긴다", () => {
    const { svg, width } = renderDiagram('flowchart LR\n  A[시작] --<ins class="red">NO</ins>--> B[끝]')!;
    expect(svg).toMatch(/^<svg/);
    expect(svg).toContain("시작");
    expect(width).toBeGreaterThan(100);
    expect(svg).toMatch(/class="red">NO</);
  });

  it("그릴 수 없으면 undefined", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(renderDiagram("flowchart LR\n  A --")).toBeUndefined();
  });
});
