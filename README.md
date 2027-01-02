# 이야기 속 찾기 놀이

고양이가 숨은 상자 찾기, 저울로 무거운 구슬 찾기, 마지막 사탕 가져가기, 여우를 피해 집에 가기처럼 그림을 눌러서 하는 짧은 놀이 모음입니다. 놀이를 고르면 바로 첫 수를 둘 수 있습니다. 태블릿에서 혼자 하는 학생에게 맞추었고 휴대 전화와 컴퓨터에서도 됩니다.

- 주소: https://emelmusekor.github.io/adversarialinteractivejudge_example/
- 주소 뒤에 `#marble` 처럼 놀이 이름을 붙이면 그 놀이부터 열립니다. 이름은 `cat` `dog` `basket` `marble` `candy` `spicy` `ox` `rabbit` `penguin` `dragon` 입니다.

## 판정

프로그램은 답을 미리 정하지 않고, 놀이하는 사람에게 가장 나쁜 경우로 대답합니다. 고양이는 늘 상자가 많은 쪽에 있다고 대답하므로 둘로 똑같이 나누어 물어야 가장 적게 물어 찾을 수 있습니다. 접시와 저울은 셋으로 나누는 문제, 사탕은 합을 맞추는 문제, OX는 끝까지 계산하는 상대, 쫓아오기는 늘 가장 가까운 길로 오는 상대입니다.

## 파일

| 파일 | 내용 |
|---|---|
| `index.html` | 화면의 뼈대 |
| `judge.js` | 판정 계산. 화면과 상관없는 함수만 있고 node에서도 불러 쓸 수 있습니다 |
| `pictures.js` | 직접 그린 SVG 그림 |
| `game.js` | 놀이 목록과 난이도(`G`), 놀이마다의 진행, 기록 |
| `style.css` | 모양과 장면의 색 |
| `fonts/` | 주아체에서 쓰는 글자만 담은 파일과 라이선스 |

기록은 그 기기의 브라우저에만 저장됩니다(`find-play:v1`).

## 고치기

`index.html`을 브라우저에서 열면 바로 실행됩니다. main 브랜치에 올리면 위 주소에 반영됩니다. `css`나 `js`를 고치면 `index.html`에 적힌 `?v=` 숫자를 올립니다. 문구에 새 글자를 쓰면 글꼴 파일에도 그 글자를 넣어야 합니다.

```
pyftsubset Jua-Regular.ttf --text-file=쓰는글자.txt --flavor=woff2 --output-file=fonts/jua.woff2
```
