# 기획자 깃 연습 저장소

kibo-ktop 의 작업 흐름(work → main, 릴리즈 노트, frontend-handoff)을 연습하는 저장소다. 쓰는 사람은 개발자가 아니라 기획자이므로,
무엇을 했는지와 `git status` 가 어떻게 보이는지를 짧게 알려 준다. 순서 전체는 `src/publishing-tools/release-workflow.html` 에 있다.

## 프롬프트별로 할 일

| 이런 말을 들으면 | 할 일 |
| --- | --- |
| "커밋 푸시하지 말고 릴리즈 노트 작성하고 프리뷰 보여 줘" | `RELEASE_NOTES_DRAFT.md` 에 카드를 쓴다(아래 규칙). 커밋 링크 자리는 `<커밋 후 채움>` 으로 둔다. `npm run preview` 를 실행하고 http://localhost:3000 을 보여 준다. 미리보기 결과 파일 2개가 `git status` 에 생겼다고 알려 준다. 커밋 · 푸시하지 않는다. |
| "카드 … 고치고 프리뷰 다시 보여 줘" | 초안을 고치고 `npm run preview` 를 다시 실행한다. |
| "작업한 파일이랑 릴리즈 카드가 1대1로 맞는지 체크해 줘" | `npm run check:cards` 결과를 그대로 보여 준다. ❌ 가 있으면 무엇을 고칠지(빠진 카드 추가 · 대상 경로 오타) 짧게 말한다. 비교에서 빼는 것: frontend-handoff 로 전달되지 않는 파일, 원본 전용 구간만 고친 파일, 프리뷰 결과. |
| "릴리즈 노트 확정, 프리뷰 변경 지워 줘" | `npm run preview:clean`. `git status` 에 작업 파일과 초안만 남았는지 보여 준다. |
| "커밋 푸시해 줘" | 미리보기 결과가 남아 있으면 먼저 `npm run preview:clean`. 작업 파일을 카드 단위로 커밋 → push → `git log -1 --format=%H` 로 카드의 `- 커밋:` 링크를 채움 → `docs(release-notes): … 카드 추가 · 커밋 링크 연결` 로 초안만 커밋 → push. |
| "커밋 링크 최종 확인하게 프리뷰 다시 보여 줘" | `npm run preview` → 화면을 보여 주고, 카드마다 커밋 링크와 확인 화면 링크가 있는지 함께 확인한다. `npm run check:cards` 도 다시 돌려 1:1 인지 알려 준다. 확인이 끝났다고 하면 `npm run preview:clean`. |
| "work 를 main 에 머지해 줘" | 미리보기 결과가 남아 있지 않은지 확인 → `git switch main` → `git pull` → `git merge work`(kibo-ktop 실제 방식: Fast-forward, 머지 커밋 없음. `--no-ff` 쓰지 않는다. Fast-forward 가 안 되면 멈추고 사용자에게 알린다) → `git push origin main` → Actions `Release main` 결과 확인 → `git pull`(봇 릴리스 커밋 받기) → `git switch work` → `git merge main`(Fast-forward) → `git push`. 끝나면 main · work 가 같은 커밋이고 기록이 한 줄이다. |
| "프리뷰 결과가 커밋에 들어갔어 …" | **reset · push --force 금지.** `npm run preview:clean` → `git add src/content/release-notes.generated.json src/content/release-notes-archive.generated.json` → `git commit -m "chore(release-notes): 미리보기 결과 되돌림"` → `git push`. |

## 지킬 것

- 사용자가 말하기 전에는 커밋 · 푸시 · 머지하지 않는다. 작업은 `work` 에서만 한다.
- `src/content/*.generated.json` 은 손으로 고치지 않는다(`npm run preview` · `preview:clean` · Actions 만 바꾼다).
- 카드는 `RELEASE_NOTES_DRAFT.md` 의 주석(`<!-- -->`) 바깥에, 원본 kibo-ktop 형식으로 쓴다: 맨 위 `- 카드는 작업할 순서대로 나열했습니다.`, `# 작업:` + `- 작업 성격: … / 검토: 가볍게|보통|꼼꼼히 — …`, 카드마다 `## [구분자]` + `### 제목`, 마지막 두 줄은 `- 확인 화면:`([삭제]는 `- 영향 화면:`) 링크와 `- 커밋:` 링크. 링크는 이 두 줄에만 두고, 변경 · 결과 · 내용에는 그 작업에 대한 설명 글자만 쓴다.
- frontend-handoff 로 전달되지 않는 파일(`src/publishing-tools/`, 원본 전용 구간, `scripts`, `docs` 등)의 변경은 카드에 쓰지 않는다.
- push 때 나오는 `⚠️` 경고는 사용자에게 그대로 보여 준다.
