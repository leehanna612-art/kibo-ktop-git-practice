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
- 커밋: [변경사항 보기](https://github.com/{organization}/{repository}/commit/{commit-hash})

## [신규 추가]

### 공지사항 화면
- 대상: src/pages/notice.html
- 적용: 신규 파일 추가

## [덮어쓰기]

### 퍼블리싱 인덱스
- 대상: src/index.html
- 적용: 지정한 파일만 교체

컴포넌트 가이드 페이지는 `[페이지 제목](/component-guide/경로)`, 서비스 화면은 `[화면 이름](/pages/경로)` 형식으로 작성하면 새 창 링크로 표시됩니다.
릴리스 성공 후 내용은 자동으로 비워집니다.
-->

- 카드는 작업할 순서대로 나열했습니다.

# 작업: 버전 업데이트 — 지난 버전도 카드로 · 접어서 표시

- 작업 성격: 문서 / 검토: 가볍게 — 퍼블리싱 인덱스 버전 업데이트 표만 바뀜, 서비스 화면 영향 없음
- 확인 화면: 퍼블리싱 인덱스(/publishing-guide/) 버전 업데이트 표 · [버전 업데이트 아카이브](/component-guide/release-archive.html)

## [덮어쓰기]

### [문서] 지난 버전(v0.0.1~v0.0.5) 릴리즈 노트를 카드로 다시 작성

- 대상:
  - src/content/release-notes.generated.json
  - src/content/release-notes-archive.generated.json
- 적용: 지정한 파일만 교체
- 내용: 커밋 제목만 있던 지난 릴리스를 작업 · 검토 배지 · 카드 · 커밋 링크 형식으로 옮김
- 커밋: [변경사항 보기](https://github.com/yhwalee0418/kibo-ktop-git-practice/commit/c1e0ff797831fcd723cadb578ba187d51d2bb9e2)

## [Diff 확인]

### [스타일] 접힌 지난 버전 줄 스타일 추가

- 대상: src/styles.css
- 변경: .release-collapse 추가(펼침 ▸/▾ 표시 · 키보드 포커스 테두리)
- 결과: 서비스 화면 모양은 그대로
- 커밋: [변경사항 보기](https://github.com/yhwalee0418/kibo-ktop-git-practice/commit/ee5f8fa2bb08bcf92d74f965bdd0f7263330c870)

## [덮어쓰기]

### [문서] 최신 버전만 펼치고 지난 버전은 접기

- 대상: src/release-notes.js
- 적용: 지정한 파일만 교체
- 함께 작업: 위 styles.css 와 한 번에 적용
- 내용: 최신 버전은 카드를 펼쳐 보이고, 지난 버전은 작업 이름 · 카드 수만 보이게 접음(눌러서 펼침)
- 커밋: [변경사항 보기](https://github.com/yhwalee0418/kibo-ktop-git-practice/commit/ee5f8fa2bb08bcf92d74f965bdd0f7263330c870)
