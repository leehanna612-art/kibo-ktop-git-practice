
- 카드는 작업할 순서대로 나열했습니다.

# 작업: 메인 화면 — 안내 문구 수정

- 작업 성격: 문구 수정 / 검토: 가볍게 — 메인 첫 문장 한 줄만 바뀜, 레이아웃 영향 없음
- 확인 화면: [메인](/pages/main.html) — PC · 모바일

## [Diff 확인]

### 메인 화면 안내 문구 수정

- 대상: src/pages/main.html
- 변경: 첫 화면 안내 문구 교체
- 결과: '환영합니다. 기업의 기술력을 한눈에 확인하세요.' → '기술평가를 시작해 보세요.'
- 커밋: [변경사항 보기](https://github.com/yhwalee0418/kibo-ktop-git-practice/commit/{commit-hash})

# 작업: [현업 요청사항] 공지사항 화면 추가

- 작업 성격: 고객사 요청 · 화면 추가 / 검토: 보통 — 새 화면 1개와 공통 스타일 추가, 기존 화면 영향 없음
- 요청: 메인 아래에서 들어가는 공지사항 목록 화면 추가
- 확인 화면: [공지사항](/pages/notice.html)

## [Diff 확인]

### [스타일] 공지 목록 스타일 추가

- 대상: src/styles.css
- 변경:
    - .notice-list · .notice-item 추가
    - 날짜 글자색을 보조 색으로 지정
- 결과: 공지 목록 줄 간격 · 날짜 색 적용
- 커밋: [변경사항 보기](https://github.com/yhwalee0418/kibo-ktop-git-practice/commit/{commit-hash})

## [신규 추가]

### 공지사항 화면

- 대상: src/pages/notice.html
- 적용: 신규 파일 추가
- 함께 작업: 위 styles.css 와 한 번에 적용
- 확인 화면: [공지사항](/pages/notice.html)
- 커밋: [변경사항 보기](https://github.com/yhwalee0418/kibo-ktop-git-practice/commit/{commit-hash})

# 작업: 컴포넌트 가이드 — 버튼 설명 보강

- 작업 성격: 문서 / 검토: 가볍게 — 가이드 문서만 바뀜, 서비스 화면 영향 없음

## [덮어쓰기]

### [문서] 컴포넌트 가이드 — 버튼 사용 기준 추가

- 대상: src/component-guide/index.html
- 적용: 지정한 파일만 교체
- 내용: 버튼 아래에 사용 기준 한 줄 추가
- 확인 화면: [컴포넌트 가이드](/component-guide/index.html)
- 커밋: [변경사항 보기](https://github.com/yhwalee0418/kibo-ktop-git-practice/commit/{commit-hash})

# 작업: 예전 로그인 화면 정리

- 작업 성격: 화면 삭제 / 검토: 꼼꼼히 — 화면이 사라지므로 이 화면으로 가는 링크가 남았는지 확인 필요

## [삭제]

### 예전 로그인 화면

- 대상: src/pages/login-old.html
- 적용: 파일 삭제
- 영향 화면: [로그인](/pages/login.html) 외 이 화면으로 가는 링크가 있는 모든 화면
- 커밋: [변경사항 보기](https://github.com/yhwalee0418/kibo-ktop-git-practice/commit/{commit-hash})
