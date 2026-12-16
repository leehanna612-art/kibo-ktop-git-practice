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

카드마다 마지막 두 줄에 화면 링크(- 확인 화면, [삭제]는 - 영향 화면)와 - 커밋 링크를 붙입니다. 링크는 이 두 줄에만 두고, 변경 · 결과 · 내용에는 작업 설명 글자만 씁니다.
컴포넌트 가이드 페이지는 `[페이지 제목](/component-guide/경로)`, 서비스 화면은 `[화면 이름](/pages/경로)` 형식, 퍼블리싱 인덱스는 `[퍼블리싱 인덱스](/publishing-guide/)`로 작성하면 새 창 링크로 표시됩니다.
릴리스 성공 후 내용은 자동으로 비워집니다.
-->

- 카드는 작업할 순서대로 나열했습니다.

# 작업: 릴리즈 카드 — 링크는 확인 화면 · 커밋 줄에만

- 작업 성격: 문서 / 검토: 가볍게 — 퍼블리싱 인덱스 버전 업데이트 표의 링크 표시만 바뀜, 서비스 화면 영향 없음
- 확인 화면: [퍼블리싱 인덱스](/publishing-guide/)

## [덮어쓰기]

### [문서] 설명 줄의 링크를 글자로 표시

- 대상: src/release-notes.js
- 적용: 지정한 파일만 교체
- 내용: 확인 화면 · 영향 화면 · 커밋 줄만 링크로 보이고, 변경 · 결과 · 내용 줄은 링크를 써도 글자만 보임
- 확인 화면: [퍼블리싱 인덱스](/publishing-guide/)
- 커밋: [변경사항 보기](https://github.com/yhwalee0418/kibo-ktop-git-practice/commit/63270578301ad65986498f0a887a71688f34585f)

## [덮어쓰기]

### [문서] 지난 카드 내용 줄의 링크 정리

- 대상:
  - src/content/release-notes.generated.json
  - src/content/release-notes-archive.generated.json
- 적용: 지정한 파일만 교체
- 함께 작업: 위 release-notes.js 와 한 번에 적용
- 내용: v0.0.9 카드 내용 줄에 들어 있던 링크를 작업 설명 글자로 바꿈
- 확인 화면: [버전 업데이트 아카이브](/component-guide/release-archive.html)
- 커밋: [변경사항 보기](https://github.com/yhwalee0418/kibo-ktop-git-practice/commit/d478af3c3af127d13cb8f2b71eba4bb62f238b2a)

# 작업: 공통 스타일 — 퍼블리셔 작업 화면용 클래스 추가

- 작업 성격: 스타일 / 검토: 가볍게 — 새 클래스만 추가, 서비스 화면 모양은 그대로
- 확인 화면: [메인](/pages/main.html)

## [Diff 확인]

### [스타일] 작업 흐름 화면용 클래스 추가

- 대상: src/styles.css
- 변경:
  - .flow · .flow-step · .step-no · .prompt · .cmd · .check · .notice 추가
  - .workflow-link 추가
- 결과: 기존 화면 모양 변화 없음(새 클래스는 퍼블리셔 작업 화면에서만 사용)
- 확인 화면: [메인](/pages/main.html) · [로그인](/pages/login.html)
- 커밋: [변경사항 보기](https://github.com/yhwalee0418/kibo-ktop-git-practice/commit/1a042b100875a915a441538ed3313e0ac0cfdc3a)
