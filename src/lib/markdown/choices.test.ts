import { expect, test } from "vitest";
import { renderKramdown } from "./kramdown/render";
import { renderMarkdown } from "./render";

const render = (markdown: string) => renderMarkdown(markdown, { image: () => "<img />" });

test("보기를 목록마다 하나씩 고르게 한다", () => {
  const html = render("1. 가\n2. `나`\n{: .choices}\n\n글\n\n1. 다\n{: .choices}");
  expect(html).toContain('<ol class="choices"><li><label><input type="radio" name="choice-1" /><span>가</span></label></li>');
  expect(html).toContain('name="choice-1" /><span><code>나</code></span>');
  expect(html).toContain('name="choice-2" /><span>다</span>');
});

test("보통 번호 목록과 RSS 에는 고르는 칸을 넣지 않는다", () => {
  expect(render("1. 가\n2. 나")).not.toContain("<input");
  expect(render("1. 가\n   - 안쪽\n{: .choices}").match(/<input/g)).toHaveLength(1);
  expect(renderKramdown("1. 가\n{: .choices}")).not.toContain("<input");
});
