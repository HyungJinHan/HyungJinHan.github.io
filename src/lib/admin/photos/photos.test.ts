import { expect, test } from "vitest";
import { createImage, findImages, markImages, PLAIN, removeMarks, rewriteImage } from "./image-text";
import { groupPhotos, nextNumber, photoPrefix } from "./library";
import { isAnimated, stripPng } from "./prepare";
import { readYoutubeId } from "./youtube";

const bytes = (text: string) => Uint8Array.from(text, (letter) => letter.charCodeAt(0));

test("고른 모양을 블로그 문법으로 적고 다시 읽는다", () => {
  const style = { alt: "배열 [1]", width: 45, place: "left", wraps: true, shadow: true, caption: "안 보임" } as const;
  const text = createImage("/a.png", style);
  expect(text).toBe('![배열 \\[1\\]](/a.png){: width="45%" .left .shadow}');
  expect(findImages(text)[0].style).toEqual({ ...style, caption: "" });
  expect(createImage("/a.png", { ...PLAIN, caption: " 그림 1 " })).toBe("![](/a.png)\n_그림 1_");
  expect(createImage("/실기-(1)/a b.png", PLAIN)).toBe("![](/실기-%281%29/a%20b.png)");
});

test("고치지 않은 부분은 쓴 그대로 남긴다", () => {
  const source = "  ![그림][image_1]{: .light .w-75 .normal }\n  _설명_\n다음";
  const [image] = findImages(source);
  expect(image.style).toEqual({ alt: "그림", width: 75, place: "center", wraps: false, shadow: false, caption: "설명" });
  expect(rewriteImage(image, image.style)).toBe(source.slice(image.from, image.to));
  expect(rewriteImage(image, { ...image.style, place: "right", wraps: true, width: 50 })).toBe('![그림][image_1]{: width="50%" .light .right}');
  expect(rewriteImage(image, { ...image.style, caption: "새 설명" })).toBe("![그림][image_1]{: .light .w-75 .normal }\n  _새 설명_");
  const [sized] = findImages('![a](/b.png){: width="972" height="589" .w-50 .left}');
  expect(rewriteImage(sized, { ...sized.style, width: null, place: "center" })).toBe("![a](/b.png)");
});

test("왼쪽 · 오른쪽은 자리만 옮기고, 글을 옆으로 흘리는 것은 따로 고른다", () => {
  const text = createImage("/a.png", { ...PLAIN, width: 50, place: "left", caption: "설명" });
  expect(text).toBe('![](/a.png){: width="50%" .align-left}\n_설명_');
  const [image] = findImages(text);
  expect(image.style).toMatchObject({ place: "left", wraps: false, caption: "설명" });
  expect(rewriteImage(image, { ...image.style, wraps: true })).toBe('![](/a.png){: width="50%" .left}');
  const [old] = findImages('![](/a.png){: width="50%" .right}');
  expect(old.style).toMatchObject({ place: "right", wraps: true });
  expect(rewriteImage(old, { ...old.style, wraps: false })).toBe('![](/a.png){: width="50%" .align-right}');
  expect(rewriteImage(old, { ...old.style, place: "center" })).toBe('![](/a.png){: width="50%"}');
});

test("코드 상자 안의 사진 문법은 건너뛴다", () => {
  const source = "```md\n![a](/a.png)\n```\n![b](/b_(1).png)";
  expect(findImages(source).map(({ raw }) => raw.alt)).toEqual(["b"]);
  expect(markImages(source)).toContain("![a](/a.png)");
  expect(removeMarks(markImages(source))).toBe(source);
});

test("새 사진의 이름은 글 주소에 다음 번호를 붙인다", () => {
  expect(photoPrefix("tree", "x")).toBe("/assets/img/posts/tree/tree-");
  expect(photoPrefix("실기-(1)?", "x")).toBe("/assets/img/posts/실기-1/실기-1-");
  expect(photoPrefix("", "new-1234567890")).toBe("/assets/img/posts/new-12345678/new-12345678-");
  expect(nextNumber("/tree-", ["/tree-2.png", "/tree-10.jpg", "/other-99.png"])).toBe(11);
  expect(nextNumber("/tree-", [])).toBe(1);
});

test("쓰고 있는 사진을 앞에 두고 이름과 폴더로 찾는다", () => {
  const paths = ["/graph/graph_1.png", "/tree/tree_1.png", "/tree/tree_2.png"];
  expect(groupPhotos(paths, "![](/tree/tree_2.png)", "")).toEqual([
    { label: "이 글의 사진", paths: ["/tree/tree_2.png"] },
    { label: "다른 글의 사진", paths: ["/graph/graph_1.png", "/tree/tree_1.png"] },
  ]);
  expect(groupPhotos(paths, "", "TREE 1").flatMap((group) => group.paths)).toEqual(["/tree/tree_1.png"]);
});

test("유튜브 주소에서 영상 ID 를 꺼낸다", () => {
  const id = "M7lc1UVf-VE";
  for (const address of [`https://www.youtube.com/watch?v=${id}&t=3s`, `youtu.be/${id}?si=x`, `https://youtube.com/shorts/${id}`, `https://m.youtube.com/live/${id}`])
    expect(readYoutubeId(address)).toBe(id);
  for (const address of ["", "글", `https://naver.com/watch?v=${id}`, `https://youtube.com.evil.com/embed/${id}`, "https://youtu.be/짧음"])
    expect(readYoutubeId(address)).toBeNull();
});

test("PNG 에서 위치 정보만 빼고, 움직이는 사진을 알아본다", async () => {
  const chunk = (name: string, data: string) => `\0\0\0${String.fromCharCode(data.length)}${name}${data}CRC!`;
  const png = (...chunks: string[]) => bytes(`\x89PNG\r\n\x1a\n${chunks.join("")}`);
  const source = png(chunk("IHDR", "h"), chunk("eXIf", "서울".replace(/./g, "x")), chunk("IDAT", "d"));
  expect(Buffer.concat(stripPng(source))).toEqual(Buffer.from(png(chunk("IHDR", "h"), chunk("IDAT", "d"))));
  expect(isAnimated("image/png", source)).toBe(false);
  expect(isAnimated("image/png", png(chunk("acTL", "a")))).toBe(true);
  expect(isAnimated("image/webp", bytes("RIFF....WEBPVP8X....\x02"))).toBe(true);
});
