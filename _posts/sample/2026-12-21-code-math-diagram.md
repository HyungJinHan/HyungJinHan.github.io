---
title: "코드, 수식, 그래프"
description: "코드 강조와 수식, Mermaid 그래프가 어떻게 보이는지"
date: 2026-12-21 12:00:00 +0900
author: Hyung-Jin Han
categories: [예시]
tags: [코드, 수식, mermaid]
math: true
mermaid: true
published: false
image:
  path: /assets/img/posts/code-math-diagram/cover.gif
  alt: ""
---

## 코드

언어를 적으면 색이 입혀집니다. 파일 이름도 붙일 수 있습니다.

```ts
export function binarySearch(numbers: number[], target: number) {
  let [low, high] = [0, numbers.length - 1];
  while (low <= high) {
    const middle = (low + high) >> 1;
    if (numbers[middle] === target) return middle;
    if (numbers[middle] < target) low = middle + 1;
    else high = middle - 1;
  }
  return -1;
}
```
{: file="binary-search.ts" }

## 수식

머리말에 `math: true`를 적습니다.

$$
\sum_{k=1}^{n} k = \frac{n(n+1)}{2}
$$

## 그래프

머리말에 `mermaid: true`를 적습니다.

```mermaid
graph LR
  A[글 쓰기] --> B[main에 커밋]
  B --> C[검사와 빌드]
  C --> D[블로그에 나옴]
```
