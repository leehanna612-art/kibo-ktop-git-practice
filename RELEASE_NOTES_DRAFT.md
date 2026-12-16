# 다음 릴리스 변경사항

<!--
일반 변경사항은 불릿(-)으로 작성하세요.
아래 예시는 형식 안내용 주석이며 실제 릴리즈 내용으로 수집되지 않습니다.
프론트엔드 전달 항목은 ## 구분자, ### 작업명, - 라벨: 내용 순서로 작성하세요.
frontend-handoff에 실제 전달되는 파일의 변경만 작성하세요.
프로젝트 서비스 페이지가 아닌 퍼블리싱 가이드 관련 파일은 [덮어쓰기]로 분류하세요.
지워야 하는 파일·화면은 [삭제]로 따로 적으세요.
같은 작업의 카드는 # 작업: 작업 이름 아래에 모으고, 그 아래에서 ## 구분자부터 다시 씁니다.
# 작업: 바로 아래에 '- 작업 성격: <성격> / 검토: 가볍게|보통|꼼꼼히 — <설명>' 한 줄을 두면 작업 머리에 검토 배지로 보입니다.

## [Diff 확인]

### 메인 화면 안내 문구 수정
- 대상: src/pages/main.html
- 변경: 첫 화면 안내 문구 교체
- 결과: '환영합니다' → '기술평가를 시작해 보세요'
- 확인 화면: [메인](/pages/main.html)
- 커밋: [변경사항 보기](https://github.com/{organization}/{repository}/commit/{commit-hash})

## [신규 추가]

### 공지사항 화면
- 대상: src/pages/notice.html
- 적용: 신규 파일 추가
- 확인 화면: [공지사항](/pages/notice.html)
- 커밋: [변경사항 보기](https://github.com/{organization}/{repository}/commit/{commit-hash})

## [덮어쓰기]

### 퍼블리싱 인덱스
- 대상: src/index.html
- 적용: 지정한 파일만 교체
- 확인 화면: [퍼블리싱 인덱스](/publishing-guide/)
- 커밋: [변경사항 보기](https://github.com/{organization}/{repository}/commit/{commit-hash})

카드마다 마지막 두 줄에 화면 링크(- 확인 화면, [삭제]는 - 영향 화면)와 - 커밋 링크를 붙입니다.
컴포넌트 가이드 페이지는 `[페이지 제목](/component-guide/경로)`, 서비스 화면은 `[화면 이름](/pages/경로)` 형식, 퍼블리싱 인덱스는 `[퍼블리싱 인덱스](/publishing-guide/)`로 작성하면 새 창 링크로 표시됩니다.
릴리스 성공 후 내용은 자동으로 비워집니다.
-->

- 카드는 작업할 순서대로 나열했습니다.

# 작업: 릴리즈 카드 — 카드마다 커밋 링크 · 관련 화면 링크

- 작업 성격: 문서 / 검토: 가볍게 — 퍼블리싱 인덱스 카드에 링크만 추가, 서비스 화면 영향 없음
- 확인 화면: [퍼블리싱 인덱스](/publishing-guide/) 버전 업데이트 표

## [덮어쓰기]

### [문서] 퍼블리싱 인덱스 링크 표시

- 대상:
  - src/release-notes.js
  - scripts/serve.mjs
- 적용: 지정한 파일만 교체
- 내용: [퍼블리싱 인덱스](/publishing-guide/) 형식도 새 창 링크로 표시, 개발 서버에서 /publishing-guide/ 주소로 인덱스가 열림
- 확인 화면: [퍼블리싱 인덱스](/publishing-guide/)
- 커밋: [변경사항 보기](https://github.com/yhwalee0418/kibo-ktop-git-practice/commit/5702f22f7892bca674874b7ea56ce144e11bc887)

## [덮어쓰기]

### [문서] 지난 카드에 관련 화면 링크 추가

- 대상:
  - src/content/release-notes.generated.json
  - src/content/release-notes-archive.generated.json
- 적용: 지정한 파일만 교체
- 함께 작업: 위 release-notes.js 와 한 번에 적용
- 내용: v0.0.1~v0.0.8 의 모든 카드 끝에 확인 화면 링크 · 커밋 링크를 붙임
- 확인 화면: [퍼블리싱 인덱스](/publishing-guide/) · [버전 업데이트 아카이브](/component-guide/release-archive.html)
- 커밋: [변경사항 보기](https://github.com/yhwalee0418/kibo-ktop-git-practice/commit/a8217b381be38781ad5dac9e618c17d6f92e6318)
