// 작업한 파일 ↔ 릴리즈 카드 1:1 확인 — npm run check:cards
// work 에서는 전달되는 작업과 전달되지 않는 작업을 섞어서 하게 된다. 그래서 '작업한 파일 중 frontend-handoff 로 전달되는 것'이
// 빠짐없이 카드의 '- 대상:' 에 들어갔는지, 반대로 카드에만 있고 실제로는 안 고친 파일이 없는지 맞춰 본다.
// 비교에서 빼는 것: frontend-handoff 로 전달되지 않는 파일 · 원본 전용 구간만 고친 파일 · 프리뷰(npm run preview)가 만든 파일.
// 기준: main 과 갈라진 지점 이후 work 에서 바뀐 모든 파일(커밋 전 · 커밋 후 모두) — 3단계 전에도, 5단계 최종 확인 때도 같은 결과.
import {execFileSync} from 'node:child_process'
import {existsSync, readFileSync} from 'node:fs'
import {parseDraftChanges} from './release-draft-parser.mjs'

const git = (...args) => execFileSync('git', args, {encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']}).trim()
const lines = (text) => text.split('\n').filter(Boolean)

let base = 'origin/main'
try {
    git('fetch', '--quiet', 'origin', 'main')
} catch {
    base = 'main'
}
const mergeBase = git('merge-base', base, 'HEAD')

// 바뀐 파일 = main 과 갈라진 뒤 커밋한 것 + 아직 커밋 안 한 것 + 새로 만든 파일
const changed = new Map()
for (const line of lines(git('diff', '--name-status', '--no-renames', mergeBase))) {
    const [status, path] = line.split('\t')
    changed.set(path, status === 'D' ? '삭제' : status === 'A' ? '추가' : '수정')
}
for (const path of lines(git('ls-files', '--others', '--exclude-standard'))) changed.set(path, '추가')

// frontend-handoff 로 가는가 — scripts/build-frontend-handoff.mjs 의 복사 목록 · 삭제 목록과 같다.
const DELIVERED_FILES = ['.gitignore', 'scripts/serve.mjs', 'scripts/check-handoff.mjs']
const PREVIEW_FILES = ['src/content/release-notes.generated.json', 'src/content/release-notes-archive.generated.json', 'src/content/version.generated.json']
const ORIGIN_ONLY = [
    /\n[ \t]*<!-- \[원본 전용 시작\] -->[\s\S]*?<!-- \[원본 전용 끝\] -->/g,
    /\/\/ \[퍼블리싱 전용 시작\][\s\S]*?\/\/ \[퍼블리싱 전용 끝\]\n/g,
]
const withoutOriginOnly = (text) => ORIGIN_ONLY.reduce((source, pattern) => source.replace(pattern, ''), text)
const onlyOriginOnlyChanged = (path) => {
    if (!existsSync(path)) return false
    let before
    try {
        before = git('show', `${mergeBase}:${path}`)
    } catch {
        return false
    }
    const after = readFileSync(path, 'utf8')
    return before.trim() !== after.trim() && withoutOriginOnly(before).trim() === withoutOriginOnly(after).trim()
}
const excludeReason = (path) => {
    if (PREVIEW_FILES.includes(path)) return '프리뷰 · 릴리스가 만드는 파일'
    if (path.startsWith('src/publishing-tools/')) return 'frontend-handoff 전달 안 됨(작업 도구)'
    if (!path.startsWith('src/') && !DELIVERED_FILES.includes(path)) return 'frontend-handoff 전달 안 됨'
    if (onlyOriginOnlyChanged(path)) return '원본 전용 구간만 고침(전달본에서 빠짐)'
    return null
}

// 카드의 대상
const cardTargets = new Map()
for (const change of parseDraftChanges(readFileSync('RELEASE_NOTES_DRAFT.md', 'utf8'))) {
    if (typeof change !== 'object' || change.type !== 'handoff') continue
    for (const {label, value} of change.details) {
        if (label !== '대상') continue
        for (const target of value.split(/\s*[,·\n]\s*/).filter(Boolean)) cardTargets.set(target, change.title)
    }
}

const delivered = []
const excluded = []
for (const [path, status] of [...changed].sort()) {
    const reason = excludeReason(path)
    if (reason) excluded.push({path, status, reason})
    else delivered.push({path, status})
}
const matched = delivered.filter(({path}) => cardTargets.has(path))
const missingCard = delivered.filter(({path}) => !cardTargets.has(path))
const cardOnly = [...cardTargets].filter(([path]) => !changed.has(path))

const out = []
out.push(`작업한 파일 ↔ 릴리즈 카드 확인 (기준: ${base} 이후 work 에서 바뀐 파일 ${changed.size}개)`)
out.push('')
out.push(`✅ 카드와 맞음 ${matched.length}개`)
for (const {path, status} of matched) out.push(`   ${path} (${status}) → 카드 "${cardTargets.get(path)}"`)
if (missingCard.length > 0) {
    out.push('')
    out.push(`❌ 작업했는데 카드가 없음 ${missingCard.length}개 — frontend-handoff 로 전달되는 파일입니다. 카드를 추가하세요.`)
    for (const {path, status} of missingCard) out.push(`   ${path} (${status})`)
}
if (cardOnly.length > 0) {
    out.push('')
    out.push(`❌ 카드에는 있는데 작업한 파일에 없음 ${cardOnly.length}개 — 경로 오타이거나, 고치지 않은 파일입니다.`)
    for (const [path, title] of cardOnly) out.push(`   ${path} ← 카드 "${title}"`)
}
if (excluded.length > 0) {
    out.push('')
    out.push(`➖ 비교에서 뺀 파일 ${excluded.length}개 — 카드에 쓰지 않습니다.`)
    for (const {path, status, reason} of excluded) out.push(`   ${path} (${status}) · ${reason}`)
}
out.push('')
out.push(
    missingCard.length === 0 && cardOnly.length === 0
        ? `✅ 1:1 로 맞습니다 — 전달되는 작업 파일 ${delivered.length}개 = 카드 대상 ${cardTargets.size}개`
        : '❌ 1:1 로 맞지 않습니다 — 위 ❌ 목록을 보고 카드를 고치세요.',
)
console.log(out.join('\n'))
