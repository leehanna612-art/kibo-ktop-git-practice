# kibo-ktop 깃 연습 저장소

kibo-ktop 과 **같은 작업 시스템**(main/work 깃플로우 · 릴리즈 노트 · GitHub Actions 자동 릴리스 · frontend-handoff)을
실제 프로젝트를 건드리지 않고 연습하는 저장소입니다. 화면은 단순한 HTML 이라 설치할 것이 없습니다(Node 만 있으면 됩니다).

## 한눈에 보는 흐름

```
 work 에서 작업·커밋·push            main 에 머지·push                    GitHub Actions (자동)
 ───────────────────────        ──────────────────────        ─────────────────────────────────────────
 화면 수정                      git merge work (Fast-forward)   ① 검증 (scripts/verify.mjs)
 RELEASE_NOTES_DRAFT.md 작성 ─▶ git push origin main     ─▶     ② 다음 버전 계산 (v0.0.1 → v0.0.2 …)
 (push 때 검증 자동 실행)                                        ③ 릴리즈 노트 생성 + 초안 비우기
                                                                ④ chore(release): vX.Y.Z 커밋 + 태그
                                                                ⑤ frontend-handoff 전달본 생성·검사
                                                                ⑥ main · 태그 push
                                                                ⑦ frontend-handoff 브랜치에 publish
```

| 브랜치             | 역할                                                     | 누가 커밋?               |
| ------------------ | -------------------------------------------------------- | ------------------------ |
| `work`             | 평소 작업하는 곳                                         | 나                       |
| `main`             | 공유(릴리스)하는 곳. `work` 머지로만 갱신                | 머지만 / 릴리스 커밋은 봇 |
| `frontend-handoff` | 개발자에게 넘기는 전달본. **직접 만들지 않음**           | GitHub Actions 봇        |

## main 과 frontend-handoff 는 내용이 다르다

kibo-ktop 과 같이 `frontend-handoff` 에는 **정해진 파일만** 전달됩니다. 릴리즈 카드는 **전달되는 파일의 변경만** 씁니다.

| 구분 | 경로 | frontend-handoff 에서 |
| --- | --- | --- |
| 전달 | `src/pages/*` · `src/component-guide/*` · `src/styles.css` · `src/content/*` | 그대로 |
| 바뀌어 전달 | `src/index.html` (퍼블리싱 인덱스) | `/publishing-guide/` 로 이동, 루트는 빈 시작 화면 |
| 바뀌어 전달 | `<!-- [원본 전용 시작] -->` ~ `<!-- [원본 전용 끝] -->` 구간 | 전달되지 않음 |
| 바뀌어 전달 | `src/constants/site.js` 의 `[퍼블리싱 전용]` 구간 | `handoff/site.js` 의 서비스 값으로 교체 |
| 바뀌어 전달 | `src/images/og-image.svg` | `src/images/og/service-og-image.svg` 로 교체, `images/og/` 는 삭제 |
| 바뀌어 전달 | `README.md` · `package.json` | 전달용으로 새로 만듦 (README 에 버전 이력) |
| 전달 안 됨 | `src/publishing-tools/` (작업 메모 — 연습용 예시) | 원본 전용 화면이 빠지는 것을 확인하는 연습용 |
| 전달 안 됨 | `RELEASE_NOTES_DRAFT.md` · `.github` · `.githooks` · `docs` · `handoff` · `scripts`(serve · check-handoff 제외) | 원본 저장소 전용 |

## 처음 한 번

```bash
npm install       # push 전 검증 훅 켜기 (kibo-ktop 의 yarn install 과 같은 역할)
npm run dev       # http://localhost:3000 에서 퍼블리싱 인덱스 · 릴리즈 노트 확인
```

## 작업 흐름 연습 (Claude Code 프롬프트로)

kibo-ktop 에서 작업을 마친 뒤 Claude Code 와 주고받는 순서 그대로입니다. 화면에서 단계별 프롬프트 · 확인할 것을 보려면
`npm run dev` → http://localhost:3000/publishing-tools/release-workflow.html

1. 작업 — "○○ 바꿔 줘. 커밋 · 푸시는 하지 마"
2. 릴리즈 노트 + 미리보기 — "커밋 푸시하지 말고 릴리즈 노트 작성하고 프리뷰 화면 보여 줘" (`npm run preview`)
   → `git status` 에 작업하지 않은 파일 2개(`src/content/release-notes*.json`)가 생김 = 미리보기 결과
3. 작업 파일 ↔ 카드 1:1 확인 — "작업한 파일이랑 릴리즈 카드가 1대1로 맞는지 체크해 줘" (`npm run check:cards`)
   → work 에서는 전달되는 작업과 안 되는 작업이 섞이므로, 전달되는 작업 파일이 카드에 빠짐없이 들어갔는지 맞춰 봄.
     전달 안 되는 파일 · 원본 전용 구간만 고친 파일 · 프리뷰 결과는 비교에서 뺌
4. 확정 → 미리보기 지우기 — "릴리즈 노트 확정. 프리뷰 때문에 생긴 변경은 지워 줘" (`npm run preview:clean`)
5. 커밋 · 푸시 — 작업 커밋 → 커밋 링크를 카드에 채움 → 카드 커밋
6. 최종 확인 — "커밋 링크 잘 들어갔는지 프리뷰 화면 다시 보여 줘" → 링크 확인 → 다시 지우기
7. main 머지 — "work 를 main 에 머지해 줘"

미리보기를 지우지 않고 커밋했다면 push 가 `❌ 미리보기 결과가 커밋에 들어갔습니다` 로 막힙니다. Claude Code 에
"프리뷰 결과가 커밋에 들어갔어. 기록을 지우거나 강제 푸시하지 말고, main 기준으로 되돌리는 커밋을 만들어서 푸시해 줘" 라고 합니다.

### kibo-ktop 과 다른 점 — 이것만 알아 두기

| 항목 | 연습 저장소 | kibo-ktop | kibo-ktop 에서는 |
| --- | --- | --- | --- |
| 1:1 확인 | `npm run check:cards` 가 정해진 기준으로 비교 | 명령이 없어 Claude 가 그때그때 비교 | 결과 목록을 직접 훑어본다 |
| 프리뷰를 안 지우고 커밋 | push 가 ❌ 로 막힘 | 막지 않고 그대로 올라감 | 프리뷰 지우기를 꼭 챙긴다 |
| 프리뷰 때 생기는 파일 | 2개 (`release-notes*.json`) | 더 많음 (`asset-versions` · `screen-registry` 등) | 작업하지 않은 파일은 모두 프리뷰 결과로 보고 지운다 |
| Claude Code 의 반응 | `CLAUDE.md` 에 프롬프트별 할 일이 있어 늘 같은 순서 | 같은 프롬프트에도 진행이 조금 다를 수 있음 | 결과를 '확인할 것'으로 직접 확인한다 |

## 연습 1 — 기본 릴리스 한 바퀴

1. 작업 브랜치로 이동

    ```bash
    git switch work
    git pull
    ```

2. `src/pages/main.html` 의 안내 문구를 바꾼다.
3. `RELEASE_NOTES_DRAFT.md` 의 주석(`<!-- -->`) **아래**에 카드를 쓴다.

    ```md
    # 작업: 메인 화면 안내 문구 수정
    - 작업 성격: 문구 수정 / 검토: 가볍게 — 문장 한 줄만 바뀜

    ## [Diff 확인]

    ### 메인 화면 안내 문구 수정
    - 대상: src/pages/main.html
    - 변경: 첫 화면 안내 문구 교체
    - 결과: '환영합니다' → '기술평가를 시작해 보세요'
    ```

4. 커밋하고 push (push 때 검증이 돌고, 형식이 틀리면 push 가 막힌다)

    ```bash
    git add src/pages/main.html RELEASE_NOTES_DRAFT.md
    git commit -m "fix(main): 메인 화면 안내 문구 수정"
    git push
    ```

5. 공유 — main 에 머지하고 push

    ```bash
    git switch main
    git pull
    git merge work            # Fast-forward — 머지 커밋 없이 main 이 work 위치로 따라감
    git push origin main
    git switch work
    ```

6. GitHub 저장소의 **Actions** 탭에서 `Release main` 이 도는 것을 본다. 끝나면:
    - **Tags** 에 새 버전(`v0.0.x`)이 생긴다.
    - `main` 에 `chore(release): v0.0.x` 커밋이 생기고 `RELEASE_NOTES_DRAFT.md` 는 빈 양식으로 돌아가 있다.
    - `frontend-handoff` 브랜치의 README 버전 이력 맨 위에 이번 버전이 추가된다.

7. **중요** — 봇이 main 에 커밋했으므로 work 에도 가져온다(안 하면 다음 머지 때 초안이 충돌한다).

    ```bash
    git switch main && git pull
    git switch work && git merge main && git push
    ```

## 연습 2 — 카드 종류 모두 써 보기

| 구분자          | 언제                                           | 필요한 줄                           |
| --------------- | ---------------------------------------------- | ----------------------------------- |
| `## [Diff 확인]` | 기존 파일 일부 수정 — 개발자가 diff 를 보고 반영 | `- 대상:` `- 변경:` `- 결과:` `- 커밋:` |
| `## [신규 추가]` | 새 파일 추가                                   | `- 대상:` `- 적용: 신규 파일 추가`    |
| `## [덮어쓰기]`  | 가이드 등 통째로 교체해도 되는 파일            | `- 대상:` `- 적용: 지정한 파일만 교체` |
| `## [삭제]`      | 지워야 하는 파일·화면                          | `- 대상:` `- 적용: 파일 삭제`          |

- 새 화면 `src/pages/notice.html` 을 만들고 `[신규 추가]` 카드로 적어 보세요.
- `src/pages/login.html` 을 지우고 `[삭제]` 카드로 적어 보세요.
- 초안을 **비워 둔 채** 릴리스하면 커밋 제목이 자동으로 릴리즈 노트가 됩니다 — 커밋 메시지를 잘 써야 하는 이유.

## 연습 3 — 일부러 틀려 보기

`## [신규추가]`(띄어쓰기 빠짐), `- 대상` 줄 빠뜨리기, 없는 파일 경로 쓰기 → kibo-ktop 과 똑같이 push 는 **막히지 않고**,
릴리스 때 그 카드가 조용히 빠집니다. 대신 push 할 때 `⚠️ 릴리즈 노트 초안 경고` 가 출력되니 꼭 읽어 보세요.
`npm run verify` 로 push 전에 미리 확인할 수 있습니다.

## 연습 4 — 충돌 풀기

1. main 의 릴리스 후 work 에 main 을 가져오지 않은 채로 다시 초안을 쓰고 main 에 머지해 본다.
2. `RELEASE_NOTES_DRAFT.md` 충돌이 나면 **내가 새로 쓴 카드만 남기고** 저장 → `git add` → `git commit`.

## 전달본까지 미리 보기 (로컬)

릴리즈 노트만 보려면 위의 `npm run preview` 를 씁니다. 개발자가 받을 전달본까지 보려면:

```bash
npm run preview:handoff                                 # 지금 초안 그대로
npm run preview:handoff -- --sample                     # 카드 종류별 예시를 붙여서
node scripts/serve.mjs .preview/repo/src                 # 릴리즈 노트가 붙은 퍼블리싱 인덱스
node scripts/serve.mjs .preview/frontend-handoff/src     # 전달본
```

저장소 파일은 바뀌지 않습니다(`.preview/` 는 git 에 올라가지 않음).

## 파일 안내

| 경로                                    | 내용                                                    | 손으로 고치나? |
| --------------------------------------- | ------------------------------------------------------- | -------------- |
| `src/pages/*.html`                      | 연습용 화면                                             | ✅             |
| `RELEASE_NOTES_DRAFT.md`                | 다음 릴리스 노트 초안                                   | ✅             |
| `src/content/*.generated.json`          | 버전 · 릴리즈 노트 (Actions 가 생성)                    | ❌             |
| `src/constants/site.js` / `handoff/site.js` | 퍼블리싱 값 / 전달본에서 바꿔 끼울 서비스 값        | 가끔           |
| `.github/workflows/release-main.yml`    | main 릴리스 자동화                                      | ❌             |
| `scripts/`                              | 검증 · 버전 · 릴리즈 노트 · handoff 생성                 | ❌             |

자세한 규칙은 [docs/GIT_CONVENTION.md](docs/GIT_CONVENTION.md).
