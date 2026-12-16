// push 전 · main 릴리스 전에 도는 검증 — kibo-ktop 의 yarn verify 역할.
// RELEASE_NOTES_DRAFT.md 형식은 kibo-ktop 처럼 push 를 막지 않는다 — 틀린 카드는 릴리즈 노트에서 조용히 빠진다.
// 대신 무엇이 빠질지 경고로만 알려 준다(⚠️ 줄). 막는 것은 생성 파일 · handoff 표식 · 화면 HTML 오류뿐이다.
import {existsSync, readFileSync, readdirSync} from 'node:fs'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {HANDOFF_MODES, parseDraftChanges, stripComments} from './release-draft-parser.mjs'

const errors = []
const fail = (message) => errors.push(message)
const warnings = []
const warn = (message) => warnings.push(message)

// 1) 생성 JSON 이 깨지지 않았는지
for (const path of [
    'src/content/version.generated.json',
    'src/content/release-notes.generated.json',
    'src/content/release-notes-archive.generated.json',
]) {
    try {
        JSON.parse(readFileSync(path, 'utf8'))
    } catch (error) {
        fail(`${path} 가 올바른 JSON 이 아닙니다 — 생성 파일은 손으로 고치지 않습니다. (${error.message})`)
    }
}

// 1-1) 미리보기 결과(npm run preview)가 남았는지 — 미리보기 줄에는 pending 표시가 붙는다.
const notices = []
const PREVIEW_FILES = ['src/content/release-notes.generated.json', 'src/content/release-notes-archive.generated.json']
const hasPreview = (text) => {
    try {
        return JSON.parse(text).releases.some((release) => release.pending)
    } catch {
        return false
    }
}
const committedPreview = PREVIEW_FILES.filter((path) => {
    try {
        return hasPreview(execFileSync('git', ['show', `HEAD:${path}`], {encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']}))
    } catch {
        return false
    }
})
if (committedPreview.length > 0) {
    const message = `미리보기 결과가 커밋에 들어갔습니다(${committedPreview.join(', ')}). npm run preview:clean → git add → git commit → git push 로 되돌리세요.`
    // Actions(main)에서는 릴리스가 미리보기 줄을 걸러내므로 막지 않는다. 내 컴퓨터의 push 만 막는다.
    if (process.env.GITHUB_ACTIONS === 'true') notices.push(message)
    else fail(message)
} else if (PREVIEW_FILES.some((path) => hasPreview(readFileSync(path, 'utf8')))) {
    notices.push('미리보기 결과가 아직 남아 있습니다(커밋은 안 됨). 확인이 끝났으면 npm run preview:clean 으로 지우세요.')
}

// 2) 릴리즈노트 초안 형식
const draft = readFileSync('RELEASE_NOTES_DRAFT.md', 'utf8')
if (!draft.startsWith('# 다음 릴리스 변경사항')) warn('RELEASE_NOTES_DRAFT.md 첫 줄은 "# 다음 릴리스 변경사항" 이어야 합니다.')

const knownModes = Object.keys(HANDOFF_MODES).map((mode) => `[${mode}]`)
let mode
stripComments(draft)
    .split('\n')
    .forEach((rawLine, index) => {
        const line = rawLine.trim()
        const where = `RELEASE_NOTES_DRAFT.md (주석 제외 ${index + 1}번째 줄) "${line}"`
        if (/^#\s+작업:/.test(line)) {
            mode = undefined
            return
        }
        if (/^#\s/.test(line) && line !== '# 다음 릴리스 변경사항') warn(`${where} — 작업 묶음은 "# 작업: 이름" 형식이어야 합니다.`)
        if (/^##\s/.test(line)) {
            const label = line.replace(/^##\s+/, '')
            if (!knownModes.includes(label)) warn(`${where} — 구분자는 ${knownModes.join(' · ')} 중 하나여야 합니다(띄어쓰기 · 대괄호 확인).`)
            mode = label
        }
        if (/^###\s/.test(line) && mode === undefined) warn(`${where} — ### 카드 제목 위에 ## [구분자] 가 먼저 있어야 합니다.`)
        // 들여 쓴 줄(  - 값)은 바로 위 라벨의 값 목록이라 검사하지 않는다(kibo-ktop 의 '- 대상:' 아래 여러 경로 · '- 변경:' 아래 여러 줄).
        if (/^\s{2,}-\s/.test(rawLine)) return
        if (/^-\s/.test(line) && mode !== undefined && !/^-\s+[^:]+:/.test(line)) warn(`${where} — 카드 안의 줄은 "- 라벨: 내용" 형식이어야 합니다.`)
    })

// 릴리즈 노트 화면에서 새 창 링크가 되는 주소 — src/release-notes.js 의 INTERNAL_LINK_PATTERN 과 같다.
const INTERNAL_LINK = /\[[^\]]+\]\(\/(?:component-guide|pages|publishing-guide)\/[^)\s]*\)/
for (const change of parseDraftChanges(draft)) {
    if (typeof change !== 'object' || change.type !== 'handoff') continue
    if (!change.details.some(({label}) => label === '대상')) warn(`카드 "${change.title}" 에 "- 대상: 파일 경로" 가 없습니다.`)
    // 카드마다 커밋 링크와 관련 화면 링크를 단다 — 개발자가 카드에서 바로 변경사항과 화면을 열어 보게 한다.
    const detail = (labels) => change.details.find(({label}) => labels.includes(label))?.value ?? ''
    if (!/\]\(https:\/\/github\.com\/[^)\s]+\/commit\/[0-9a-f]{7,40}\)/.test(detail(['커밋'])))
        warn(`카드 "${change.title}" 에 "- 커밋: [변경사항 보기](https://github.com/…/commit/<커밋 값>)" 링크가 없습니다.`)
    for (const {label, value} of change.details) {
        if (!['확인 화면', '영향 화면', '커밋', 'GitHub Diff', 'Diff 링크'].includes(label) && /\]\([^)\s]+\)/.test(value))
            warn(`카드 "${change.title}" 의 "${label}" 에 링크가 있습니다. 링크는 확인 화면 · 커밋 줄에만 두고, ${label} 에는 작업 설명 글자만 씁니다.`)
    }
    const screenLabel = change.mode === 'delete' ? '영향 화면' : '확인 화면'
    if (!INTERNAL_LINK.test(detail(['확인 화면', '영향 화면'])))
        warn(`카드 "${change.title}" 에 "- ${screenLabel}: [화면 이름](/pages/…)" 링크가 없습니다.`)
    for (const {label, value} of change.details) {
        if (label !== '대상') continue
        // 삭제 카드는 이미 지운 파일을 가리키므로 존재 검사를 하지 않는다.
        for (const target of value.split(/\s*[,·\n]\s*/)) {
            if (change.mode !== 'delete' && target && !existsSync(target)) warn(`카드 "${change.title}" 의 대상 "${target}" 이 저장소에 없습니다.`)
        }
    }
}

// 3) handoff 가 바꿔 끼울 자리가 남아 있는지
const siteSource = readFileSync('src/constants/site.js', 'utf8')
const publishingBlock = /\/\/ \[퍼블리싱 전용 시작\][\s\S]*?\/\/ \[퍼블리싱 전용 끝\]\n/
if (!publishingBlock.test(siteSource)) {
    fail('src/constants/site.js 의 [퍼블리싱 전용 시작] ~ [퍼블리싱 전용 끝] 표식이 사라졌습니다 — handoff 빌드가 실패합니다.')
} else if (/퍼블리싱 전용/.test(siteSource.replace(publishingBlock, ''))) {
    fail('src/constants/site.js — 표식 구간 밖에 "퍼블리싱 전용" 이라는 글자가 있으면 handoff 검사가 실패합니다.')
}

// 3-1) 원본 전용 구간 표식이 짝을 이루는지 — 짝이 깨지면 handoff 빌드가 실패한다.
for (const path of ['src/index.html', 'src/component-guide/index.html']) {
    const html = readFileSync(path, 'utf8')
    if (!/<!-- \[원본 전용 시작\] -->[\s\S]*?<!-- \[원본 전용 끝\] -->/.test(html)) {
        fail(`${path} — <!-- [원본 전용 시작] --> ~ <!-- [원본 전용 끝] --> 표식이 깨졌습니다.`)
    }
}
if (!existsSync('src/images/og/service-og-image.svg')) fail('src/images/og/service-og-image.svg 가 없습니다 — handoff 공유 이미지로 전달되는 파일입니다.')

// 4) 화면 HTML 기본 검사
for (const file of readdirSync('src/pages').filter((name) => name.endsWith('.html'))) {
    const html = readFileSync(join('src/pages', file), 'utf8')
    if (!/<html lang="ko">/.test(html)) fail(`src/pages/${file} — <html lang="ko"> 가 필요합니다.`)
    if (!/<title>[^<]+<\/title>/.test(html)) fail(`src/pages/${file} — <title> 이 비어 있습니다.`)
}

if (notices.length > 0) console.warn(`⚠️  미리보기\n${notices.map((message) => `  - ${message}`).join('\n')}`)

if (warnings.length > 0) {
    console.warn(
        `⚠️  릴리즈 노트 초안 경고 ${warnings.length}건 — push 는 되지만, 이대로 main 에 올리면 해당 카드가 빠지거나 틀리게 보입니다.\n${warnings.map((message) => `  - ${message}`).join('\n')}`,
    )
}

if (errors.length > 0) {
    console.error(`❌ 검증 실패 ${errors.length}건\n${errors.map((message) => `  - ${message}`).join('\n')}`)
    process.exit(1)
}
console.log('✅ 검증 통과')
