// ─── 사이트 값 ────────────────────────────────────────────────────
// frontend-handoff 를 만들 때 아래 시작~끝 표식 사이 구간은 handoff/site.js 의 실제 서비스 값으로 바뀐다.
// (kibo-ktop 의 src/constants/site.ts ↔ handoff/site.ts 와 같은 구조)

// [퍼블리싱 전용 시작]
export const SITE_URL = 'https://kibo-ktop-git-practice.example.com'
export const SITE_NAME = '연습용 퍼블리싱 가이드'
export const SITE_ALLOW_INDEXING = false // 퍼블리싱 가이드는 검색 수집 거부
// [퍼블리싱 전용 끝]

export const REPOSITORY_URL = 'https://github.com/{organization}/kibo-ktop-git-practice'
