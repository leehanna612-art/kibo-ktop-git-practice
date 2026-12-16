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

# 작업: 공통 스타일 — 쓰지 않는 클래스 정리

- 작업 성격: 스타일 정리 / 검토: 가볍게 — 어느 화면에서도 쓰지 않는 클래스만 지움, 화면 모양 변화 없음
- 확인 화면: [메인](/pages/main.html)

## [Diff 확인]

### [스타일] 작업 흐름 화면 전용 클래스 삭제

- 대상: src/styles.css
- 변경:
  - .flow · .flow-map · .flow-step · .step-no 삭제
  - .prompt · .cmd · .check · .notice 삭제
- 결과: 서비스 화면 · 컴포넌트 가이드 모양 변화 없음(지운 클래스는 전달본의 어느 화면에서도 쓰지 않음)
- 확인 화면: [메인](/pages/main.html) · [로그인](/pages/login.html)
- 커밋: [변경사항 보기](https://github.com/yhwalee0418/kibo-ktop-git-practice/commit/eaa1ecec1e9194ed0f2074b20bd6669a6740f49f)
