# Git 워크플로 & 커밋 컨벤션 (연습용 요약)

kibo-ktop 의 `docs/GIT_CONVENTION.md` 와 같은 규칙입니다.

## 브랜치

| 브랜치 | 역할                          | 커밋                                       |
| ------ | ----------------------------- | ------------------------------------------ |
| `main` | 공유하는 안정 브랜치          | 직접 커밋하지 않는다(`work` 머지로만 갱신) |
| `work` | 작업 브랜치                   | 직접 커밋                                  |

- work → main 머지는 `git merge work` — Fast-forward 로 끝나 머지 커밋이 생기지 않는다(kibo-ktop 실제 작업과 같음).
  기록이 한 줄로 이어지고, 릴리스마다 붙는 `chore(release)` 커밋 + 태그가 "언제 공유했는지"의 표시가 된다.
- main push 후 Actions 가 만드는 `chore(release): vX.Y.Z` 커밋 + 태그가 공유 이력이다.
- 릴리스 뒤에는 main 을 pull 하고 work 에 `git merge main` 으로 가져온다(봇 커밋 반영, 이것도 Fast-forward). 끝나면 main · work 가 같은 커밋을 가리킨다.
- 훅을 건너뛰는 `git push --no-verify` 는 쓰지 않는다.

## 버전

`vMAJOR.MINOR.PATCH`. PATCH 는 0~9 만 쓰고 9 다음은 MINOR 를 올린다. 예) `v0.0.9 → v0.1.0`

## 커밋 메시지

```
<type>(<scope>): <subject>
```

| type       | 의미                            |
| ---------- | ------------------------------- |
| `feat`     | 기능 · 화면 추가                |
| `fix`      | 버그 · 문구 수정                |
| `docs`     | 문서 변경                       |
| `style`    | 포맷팅 등 동작에 영향 없는 변경 |
| `refactor` | 구조만 개선                     |
| `chore`    | 설정 · 잡무                     |

- subject 는 한글 명령형, 마침표 없음. 예) `fix(main): 메인 화면 안내 문구 수정`
- 한 커밋에는 의미 있는 변경 하나만.
- 릴리즈 노트 초안이 비어 있으면 커밋 subject 가 그대로 릴리즈 노트가 된다.
