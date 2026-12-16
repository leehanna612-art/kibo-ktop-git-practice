// frontend-handoff 전달본을 만든다 — kibo-ktop 의 build-frontend-handoff.mjs 를 연습용으로 줄인 것.
// 원본처럼: 필요한 파일만 복사 → 퍼블리싱 전용 값 교체 → 시작 화면 교체 → package.json · README(버전 이력) 생성
import {cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {basename, resolve} from 'node:path'
import process from 'node:process'

const outputArgument = process.argv[2]
if (!outputArgument) throw new Error('사용법: node scripts/build-frontend-handoff.mjs <output-directory>')

const repositoryRoot = process.cwd()
const outputDirectory = resolve(outputArgument)
if (outputDirectory === repositoryRoot || basename(outputDirectory) !== 'frontend-handoff') {
    throw new Error('출력 경로는 현재 저장소 밖의 frontend-handoff 디렉터리여야 합니다.')
}

const copy = (source, destination = source) => {
    const sourcePath = resolve(repositoryRoot, source)
    if (existsSync(sourcePath)) cpSync(sourcePath, resolve(outputDirectory, destination), {recursive: true})
}

rmSync(outputDirectory, {recursive: true, force: true})
mkdirSync(outputDirectory, {recursive: true})

// 1) 전달할 파일만 복사 — 이 목록에 없는 것은 전달되지 않는다(kibo-ktop 과 같은 방식).
//    안 가는 것: .github · .githooks · docs · handoff · README.md(전달용으로 새로 씀) · RELEASE_NOTES_DRAFT.md
//              · package.json(전달용으로 새로 씀) · scripts 의 원본 전용 스크립트(검증 · 릴리즈 노트 · handoff 생성 · 미리보기)
for (const path of ['.gitignore', 'src', 'scripts/serve.mjs', 'scripts/check-handoff.mjs']) copy(path)

const copyRequiredHandoffAsset = (source, destination) => {
    const sourcePath = resolve(repositoryRoot, source)
    if (!existsSync(sourcePath)) throw new Error(`handoff 전용 파일이 없습니다: ${source}`)
    cpSync(sourcePath, resolve(outputDirectory, destination), {recursive: true})
}
const replaceRequired = (source, pattern, replacement, label) => {
    const replaced = source.replace(pattern, replacement)
    if (replaced === source) throw new Error(`handoff 에서 바꿀 자리를 찾지 못했습니다: ${label}`)
    return replaced
}
const rewriteHandoffFile = (path, replacements) => {
    const filePath = resolve(outputDirectory, path)
    const rewritten = replacements.reduce(
        (source, [pattern, replacement, label]) => replaceRequired(source, pattern, replacement, label),
        readFileSync(filePath, 'utf8'),
    )
    writeFileSync(filePath, rewritten)
}

// 2) 원본 저장소 전용 화면(작업 메모 — 연습용 예시)은 지운다(kibo-ktop 의 open-screen 경유 화면 · 상수 파일 삭제와 같은 자리).
rmSync(resolve(outputDirectory, 'src/publishing-tools'), {recursive: true, force: true})

// 3) HTML 안의 [원본 전용 시작] ~ [원본 전용 끝] 구간을 잘라 낸다. 자리를 못 찾으면 멈춘다.
const ORIGIN_ONLY_BLOCK = /\n[ \t]*<!-- \[원본 전용 시작\] -->[\s\S]*?<!-- \[원본 전용 끝\] -->/
for (const path of ['src/index.html', 'src/component-guide/index.html']) {
    rewriteHandoffFile(path, [[ORIGIN_ONLY_BLOCK, '', `${path} 의 원본 전용 구간`]])
}

// 4) 사이트 값의 퍼블리싱 전용 구간을 handoff/site.js 의 서비스 값으로 바꾼다.
rewriteHandoffFile('src/constants/site.js', [
    [
        /\/\/ \[퍼블리싱 전용 시작\][\s\S]*?\/\/ \[퍼블리싱 전용 끝\]\n/,
        readFileSync(resolve(repositoryRoot, 'handoff/site.js'), 'utf8'),
        '사이트 설정의 퍼블리싱 전용 구간',
    ],
])

// 5) 공유 이미지 — 원본의 og-image 는 퍼블리싱 가이드용이라 전달하지 않고, 서비스 이미지를 같은 이름으로 넣는다.
//    원본 위치(images/og/)는 지워 전달본에는 images/og-image.svg 한 장만 남긴다(kibo-ktop 의 public/og-image.png 와 같음).
rmSync(resolve(outputDirectory, 'src/images/og-image.svg'), {force: true})
copyRequiredHandoffAsset('src/images/og/service-og-image.svg', 'src/images/og-image.svg')
rmSync(resolve(outputDirectory, 'src/images/og'), {recursive: true, force: true})

// 6) 퍼블리싱 인덱스는 /publishing-guide 로 옮기고, 루트는 서비스 메인으로 바꿀 빈 시작 화면으로 둔다.
mkdirSync(resolve(outputDirectory, 'src/publishing-guide'), {recursive: true})
cpSync(resolve(outputDirectory, 'src/index.html'), resolve(outputDirectory, 'src/publishing-guide/index.html'))
writeFileSync(
    resolve(outputDirectory, 'src/index.html'),
    `<!doctype html>
<html lang="ko">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="noindex" />
        <title>프론트엔드 프로젝트</title>
        <link rel="stylesheet" href="/styles.css" />
    </head>
    <body>
        <main>
            <h1>프론트엔드 프로젝트</h1>
            <p class="muted">이 페이지를 서비스의 메인 화면으로 교체하세요.</p>
            <p><a href="/publishing-guide/">퍼블리싱 인덱스 보기</a></p>
        </main>
    </body>
</html>
`,
)

// 7) package.json — 버전은 이번 릴리스 버전
const {version: releaseTag} = JSON.parse(readFileSync(resolve(repositoryRoot, 'src/content/version.generated.json'), 'utf8'))
const releaseVersion = String(releaseTag).replace(/^v/, '')
writeFileSync(
    resolve(outputDirectory, 'package.json'),
    `${JSON.stringify(
        {
            name: 'kibo-ktop-git-practice-frontend-handoff',
            version: releaseVersion,
            private: true,
            scripts: {dev: 'node scripts/serve.mjs src', check: 'node scripts/check-handoff.mjs'},
        },
        null,
        4,
    )}\n`,
)

// 8) README — 이전 전달본 README 의 버전 이력 표를 이어 붙인다(최신이 위).
const sourceCommit = process.env.HANDOFF_SOURCE_COMMIT ?? 'local'
const sourceBranch = process.env.HANDOFF_SOURCE_BRANCH ?? 'local'
const generatedAt = process.env.HANDOFF_GENERATED_AT ?? new Date().toISOString()
const previousReadmePath = process.env.HANDOFF_PREVIOUS_README

const parseHistoryRow = (line) => {
    const cells = line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((cell) => cell.trim().replace(/^`(.*)`$/, '$1'))
    if (cells.length !== 4 || cells[0] === '버전' || /^[-:]+$/.test(cells[0])) return undefined
    return {version: cells[0], sourceBranch: cells[1], sourceCommit: cells[2], generatedAt: cells[3]}
}
const previousHistory =
    previousReadmePath && existsSync(previousReadmePath)
        ? readFileSync(previousReadmePath, 'utf8')
              .split('\n')
              .filter((line) => line.startsWith('|'))
              .map(parseHistoryRow)
              .filter(Boolean)
        : []
const history = [{version: `v${releaseVersion}`, sourceBranch, sourceCommit, generatedAt}, ...previousHistory].filter(
    (record, index, records) => records.findIndex((candidate) => candidate.version === record.version) === index,
)
const historyTable = [
    '| 버전 | 원본 브랜치 | 원본 커밋 | 생성 시각 |',
    '| --- | --- | --- | --- |',
    ...history.map(({version, sourceBranch: branch, sourceCommit: commit, generatedAt: time}) => `| ${version} | ${branch} | \`${commit}\` | ${time} |`),
].join('\n')

writeFileSync(
    resolve(outputDirectory, 'README.md'),
    `# Frontend handoff

연습 저장소의 검증을 통과한 프론트엔드 전달본입니다. main 릴리스마다 GitHub Actions 가 자동으로 갱신합니다.

## 버전 이력

최신 전달본이 위에 표시됩니다.

${historyTable}

## 실행

\`\`\`bash
npm run dev   # http://localhost:3000
\`\`\`

## 주요 경로

- \`/\`: 서비스 메인 화면으로 교체할 최소 시작 페이지
- \`/publishing-guide/\`: 원본 저장소의 퍼블리싱 인덱스(릴리즈 노트 포함)
- \`/pages/\`: 화면 HTML

## 사이트 값

\`src/constants/site.js\` — \`[프론트엔드 연동]\` 주석을 검색해 배포 전에 바꿀 값을 확인합니다.
`,
)

console.log(`✅ frontend-handoff 생성 완료 — ${outputDirectory} (v${releaseVersion}, ${sourceCommit})`)
