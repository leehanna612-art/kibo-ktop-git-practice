// GitHub Actions 릴리스 단계에서 릴리즈노트를 확정한다 — kibo-ktop 의 compute-asset-versions.mjs 중 릴리즈노트 부분.
// 1) RELEASE_NOTES_DRAFT.md 를 읽어 카드로 만들고(비어 있으면 지난 태그 이후 커밋 제목을 자동 수집)
// 2) release-notes.generated.json(최근 30개) · release-notes-archive.generated.json(전체) · version.generated.json 을 쓰고
// 3) 초안을 빈 양식으로 되돌린다.
// ⚠️ 직접 실행할 때도 RELEASE_VERSION=vX.Y.Z 가 반드시 필요하다. 로컬에서 결과만 보려면 npm run preview:release 를 쓴다.

import {readFileSync, writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {parseDraftChanges} from './release-draft-parser.mjs'

const RELEASE_NOTES_DRAFT = 'RELEASE_NOTES_DRAFT.md'
const EMPTY_DRAFT = 'scripts/empty-release-notes-draft.md'
const VERSION_OUTPUT = 'src/content/version.generated.json'
const RELEASE_NOTES_OUTPUT = 'src/content/release-notes.generated.json'
const RELEASE_NOTES_ARCHIVE_OUTPUT = 'src/content/release-notes-archive.generated.json'

const releaseVersion = process.env.RELEASE_VERSION

if (!releaseVersion || !/^v\d+\.\d+\.\d+$/.test(releaseVersion)) {
    throw new Error('RELEASE_VERSION=vX.Y.Z 형식의 다음 릴리스 버전이 필요합니다.')
}

const writeJson = (path, value) => writeFileSync(path, `${JSON.stringify(value, null, 4)}\n`)
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'))
const git = (...args) => execFileSync('git', args, {encoding: 'utf8'}).trim()

const previousTag = git('tag', '--list', 'v[0-9]*.[0-9]*.[0-9]*', '--sort=-v:refname').split('\n')[0]
const releaseRange = previousTag ? `${previousTag}..HEAD` : 'HEAD'
const commitSubjects = git('log', releaseRange, '--format=%s', '--no-merges')
    .split('\n')
    .filter(Boolean)
    .filter((subject) => !subject.startsWith('chore(release):'))

const summarizeSubject = (subject) =>
    subject.replace(/^(?:feat|fix|docs|refactor|perf|test|build|ci|chore|style)(?:\([^)]*\))?!?:\s*/i, '').trim()

const draftChanges = parseDraftChanges(readFileSync(RELEASE_NOTES_DRAFT, 'utf8'))
const automaticChanges = [...new Set(commitSubjects.map(summarizeSubject).filter(Boolean))].slice(0, 8)
const changes = draftChanges.length > 0 ? draftChanges : automaticChanges
// 릴리스 날짜 — 릴리스를 만드는 날(한국 날짜)
const releasedAt = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Asia/Seoul'}).format(new Date())

const currentRelease = {
    version: releaseVersion,
    releasedAt,
    changes: changes.length > 0 ? changes : ['릴리스 메타데이터 업데이트'],
}
const withoutCurrent = (releases) => releases.filter((release) => release.version !== releaseVersion)

writeJson(VERSION_OUTPUT, {version: releaseVersion})
writeJson(RELEASE_NOTES_OUTPUT, {
    releases: [currentRelease, ...withoutCurrent(readJson(RELEASE_NOTES_OUTPUT).releases)].slice(0, 30),
})
writeJson(RELEASE_NOTES_ARCHIVE_OUTPUT, {
    releases: [currentRelease, ...withoutCurrent(readJson(RELEASE_NOTES_ARCHIVE_OUTPUT).releases)],
})
if (process.env.PRESERVE_RELEASE_NOTES_DRAFT !== 'true') {
    writeFileSync(RELEASE_NOTES_DRAFT, readFileSync(EMPTY_DRAFT, 'utf8'))
}

console.log(
    `✅ 릴리스 메타데이터 생성 완료 (${releaseVersion}, 릴리스 노트: ${
        draftChanges.length > 0 ? '수동 초안' : '커밋 제목 자동 수집'
    })`,
)
