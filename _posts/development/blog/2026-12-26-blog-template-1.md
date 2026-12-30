---
title: looks-like-code 템플릿 제작기 - 프로젝트 시작
description: looks-like-code 블로그 템플릿 제작과 배포 프로젝트의 시작
categories: [Development, Blog]
tags: [blog, template, github, claude-code]
pin: false
math: true
mermaid: true
published: true
done: true
date: '2026-12-27 00:02:57'
image:
  path: /assets/img/posts/getting-started/cover.gif
  alt: 블로그 제작 gif
---

> [looks-like-code 템플릿](https://template.hyungjinhan.com/){: target="_blank" }
>
> 위 링크를 통해 블로그 템플릿을 체험할 수 있으며, Template Repository로 공개되어 있습니다.
> 
> 많은 이용 부탁드리며, 해당 템플릿은 꾸준히 업데이트 할 예정입니다.
{: .prompt-tip}

## 블로그 리뉴얼을 시작하다

처음은 기존의 Jekyll로 정적 페이지를 생성해서 블로그를 만들어 사용했다.
희망찬 미래를 그리며 기존에 노션에 꾸역꾸역 작성해놓았던 공부한 것들을 옮기면서 블로그를 채워나가기 시작했다.

구글 애드센스로 광고도 붙여보고, 검색어 노출을 위해 서치 콘솔과 네이버의 서치 어드바이저도 설정했다.

당연히 검색어 노출은 금방 될 것이라고 생각했지만...블로그 색인 생성이 정상적으로 되지 않았고 그럴 수록에 블로그 관리의 열정도 점점 식어가고 게시글 관리도 귀찮아지기 시작하면서 점점 블로그 관리를 소홀히 하기 시작했다.

### 시작은 검색 노출부터...

글을 100개에 가깝게 썼는데 구글은 9개 밖에 몰랐다.

색인 생성의 문제가 발생했는데 해결을 위해 몇개월을 해매다가 유기해버렸고, 이참에 확인해보겠다는 심산으로 이것 저것 손보다보니 갑자기 욕심이 나기 시작했다.

### 블로그의 리뉴얼 기획을 시작하다

점점 AI를 활용한 코드 작업 비중이 늘어나며 나도 개인 프로젝트를 위해 클로드 코드를 사용하면서 문뜩 블로그 리뉴얼을 해보면 어떨까라는 생각이 들었다.

언젠간 해야지가 지금이라고 느껴졌고, 바로 컨셉부터 구상하기 시작했다.

우선 GitHub Page의 경우 게시글을 작성해서 git으로 커밋을 하고 배포를 하고 하는 과정이 귀찮았기에 <ins>블로그 내에서 관리</ins>할 수 있게 만드는게 첫 번째였고, 두 번째는 <ins>내가 원하는 테마 제작</ins>이었다.

전체적인 기획안을 들고 클로드 코드와 작업을 시작했고, 디테일한 부분들은 부족하지만 전체적인 VS Code의 컨셉으로 만들어졌고 갑자기 욕심이 나기 시작했다.

> Jekyll에서 Next.js로 마이그레이션을 해, 말아...

## 먼저 테마를 기획하자

일단 차근차근 시작하기로 했다.

우선 테마를 먼저 기획해서 보이는 곳을 먼저 수정하는 방향으로 진행하기로 했다.

개발 블로그이고 자주 사용하기 때문에 매일 사용하는 VS Code 편집기를 닮는다면 사용하는데 재밌겠다고 생각했고, 곧바로 VS Code를 실행시켜 전체적인 틀을 구상했다.

우선 기존에 게시글에 존재하던 카테고리를 각 게시글의 폴더, 수정 기록은 커밋 기록과 비슷하게 타임라인으로 UI를 짜는 등 목업을 먼저 짜보고 결정했다.

### 블로그의 첫 화면

![PC 왼쪽 메뉴 말풍선](/assets/img/posts/blog-template-1/blog-template-1-1.png){: width="80%" .align-left}

![PC 새 글 안내](/assets/img/posts/blog-template-1/blog-template-1-2.png){: width="80%" .align-left}

우선 블로그 첫 화면과 게시글 내용 화면을 실제 코드 편집기와 유사한 형태로 목업을 생성했다.

첫 화면은 최신 글들을 보여주고 내 블로그의 정보를 간략하게 보여주는 것을 목적으로 목업을 생성했으며, 메뉴 이동은 편집기와 동일하게 사이드바의 아이콘 클릭으로 이동할 수 있도록 구성했다.

그리고 보너스로 게시글 최신화 타임라인까지 추가하는 것으로 메인 페이지를 구성했다.

### VS Code 확장 프로그램 화면을 이용하자

또한 각 게시글의 카테고리와 태그 화면의 경우 고민 끝에 VS Code 확장 프로그램 탭 구조를 따와서 목업을 세웠다.

![확장형 PC 카테고리](/assets/img/posts/blog-template-1/blog-template-1-3.png){: width="80%" .align-left}

![확장형 PC 카테고리 하나](/assets/img/posts/blog-template-1/blog-template-1-4.png){: width="80%" .align-left}

위와 같이 확장 프로그램의 각각의 상세 정보 화면과 같은 식으로 UI를  구성했고,

![ PC 태그](/assets/img/posts/blog-template-1/blog-template-1-5.png){: width="80%" .align-left}

![확장형 PC 태그 하나](/assets/img/posts/blog-template-1/blog-template-1-6.png){: width="80%" .align-left}

위 화면처럼 태그 또한 마찬가지고 각 태그에 해당하는 게시글을 나열하는 식으로 목업을 구성했다.

### 기타 화면들 구성

![PC 검색](/assets/img/posts/blog-template-1/blog-template-1-7.png){: width="80%" .align-left}

![아카이브 1안 Git Graph](/assets/img/posts/blog-template-1/blog-template-1-8.png){: width="80%" .align-left}

편집기의 검색 기능을 게시글 찾는 검색 기능으로 구성했으며, 가장 고민을 많이 했던 화면은 아카이브 화면이다.

단순 기록처럼 나열된 게시글 아카이브는 뭔가 재미가 없었고, 깃 잔디, 깃 브랜치 등 많은 고민 끝에 깃 그래프 화면으로 아카이브 기록을 보기 좋게 정리하는 것으로 목업을 구성했다.

## 이제부터 코드 작업 시작

이제 서서히 코드 작업을 시작해야 했다.

어떤 환경으로 마이그레이션을 하고, 그에 따른 게시글을 어떻게 옮길지 등, 생각보다 고민할 거리가 많았고 일단 Jekyll에서는 벗어나야겠다는 마음가짐으로 코드 작업을 기획하기 시작했다.

그렇게 본격적인 블로그 리뉴얼 작업이 시작되는데...

다음 게시글에서 계속...
