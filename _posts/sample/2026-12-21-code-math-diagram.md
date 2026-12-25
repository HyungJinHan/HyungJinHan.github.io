---
title: "코드, 수식, 그래프"
description: "코드, 수식, Mermaid 그래프를 쓰는 방법과 보이는 모습"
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

**이렇게 적으면** 상자의 내용을 쓰면 바로 아래처럼 보입니다. 그대로 복사해 내 글에 붙여 넣어도 됩니다.

## 코드

백틱(`) 세 개로 감싸고, 여는 줄에 언어를 적습니다. 바로 아래 줄에 파일 이름도 붙일 수 있습니다.

````markdown
```ts
export const add = (a: number, b: number) => a + b;
```
{: file="add.ts" }
````
{: file="이렇게 적으면" }

```ts
export const add = (a: number, b: number) => a + b;
```
{: file="add.ts" }

## 수식

한가운데에 크게 보이려면 `$$`로 감싸고 위아래를 한 줄씩 비웁니다. 문장 안에서는 `$` 하나로 감쌉니다.

```markdown
$$
\sum_{k=1}^{n} k = \frac{n(n+1)}{2}
$$

문장 안에서는 $a^2 + b^2 = c^2$처럼 씁니다.
```
{: file="이렇게 적으면" }

$$
\sum_{k=1}^{n} k = \frac{n(n+1)}{2}
$$

문장 안에서는 $a^2 + b^2 = c^2$처럼 씁니다.

> 글 정보에서 **수식 사용**을 켜야 보입니다. 파일로 쓸 때는 머리말에 `math: true`를 적습니다.
{: .prompt-info }

## 그래프

코드처럼 감싸고 언어 자리에 `mermaid`를 적습니다.

````markdown
```mermaid
graph LR
  A[글 쓰기] --> B[main에 커밋]
  B --> C[검사와 빌드]
  C --> D[블로그에 나옴]
```
````
{: file="이렇게 적으면" }

```mermaid
graph LR
  A[글 쓰기] --> B[main에 커밋]
  B --> C[검사와 빌드]
  C --> D[블로그에 나옴]
```

> 글 정보에서 **다이어그램 사용**을 켜야 보입니다. 파일로 쓸 때는 머리말에 `mermaid: true`를 적습니다.
{: .prompt-info }

## 더 넣을 수 있는 것

위의 세 가지는 일부입니다. 코드는 `java`, `python`, `sql` 같은 다른 언어도 되고, 그래프는 순서도 말고도 [여러 종류](https://mermaid.js.org/intro/){: target="_blank" }를 그릴 수 있습니다. 이런 것도 있습니다.

- **글자**: 제목, 굵게, 색 강조, 취소선, 링크
- **목록**: 번호 목록, 할 일 목록, 용어 설명
- **상자**: 인용, 안내 상자, 접는 글, 표
- **이미지**: 크기 정한 이미지, 설명 붙은 이미지, 테마별 이미지
- **공부용**: 빈칸, 각주

외우지 않아도 됩니다. 글 관리에서 본문을 쓰다가 줄 맨 앞이나 빈칸 뒤에 **`/`** 를 누르면 목록이 뜨고, 고르면 바로 들어갑니다. `/표`처럼 이어서 치면 바로 찾습니다. **문법** 탭에는 모양과 예시가 모두 있습니다. 자세한 방법은 [글 관리에서 글 쓰기]({{site.url}}/posts/writing-in-admin/)에 있습니다.
