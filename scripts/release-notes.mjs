// GitHub Actions 릴리스 단계에서 릴리즈노트를 확정한다 — kibo-ktop 의 compute-asset-versions.mjs 중 릴리즈노트 부분.
// 1) RELEASE_NOTES_DRAFT.md 를 읽어 카드로 만들고(비어 있으면 지난 태그 이후 커밋 제목을 자동 수집)
// 2) release-notes.generated.json(최근 30개) · release-notes-archive.generated.json(전체) · version.generated.json 을 쓰고
// 3) 초안을 빈 양식으로 되돌린다.
// ⚠️ 직접 실행할 때도 RELEASE_VERSION=vX.Y.Z 가 반드시 필요하다. 화면에서 미리 보려면 npm run preview 를 쓴다.
// RELEASE_PREVIEW=true(npm run preview): 초안을 지우지 않고, version.generated.json 도 그대로 두고, 새 줄에 pending 표시를 단다.

import {readFileSync, writeFileSync} from 'node:fs'
import {collectReleaseChanges} from './release-changes.mjs'

const RELEASE_NOTES_DRAFT = 'RELEASE_NOTES_DRAFT.md'
const EMPTY_DRAFT = 'scripts/empty-release-notes-draft.md'
const VERSION_OUTPUT = 'src/content/version.generated.json'
const RELEASE_NOTES_OUTPUT = 'src/content/release-notes.generated.json'
const RELEASE_NOTES_ARCHIVE_OUTPUT = 'src/content/release-notes-archive.generated.json'

const releaseVersion = process.env.RELEASE_VERSION
const isPreview = process.env.RELEASE_PREVIEW === 'true'

if (!releaseVersion || !/^v\d+\.\d+\.\d+$/.test(releaseVersion)) {
    throw new Error('RELEASE_VERSION=vX.Y.Z 형식의 다음 릴리스 버전이 필요합니다.')
}

const writeJson = (path, value) => writeFileSync(path, `${JSON.stringify(value, null, 4)}\n`)
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'))
const {source, changes} = collectReleaseChanges()
// 릴리스 날짜 — 릴리스를 만드는 날(한국 날짜)
const releasedAt = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Asia/Seoul'}).format(new Date())

const currentRelease = {
    version: releaseVersion,
    releasedAt,
    changes: changes.length > 0 ? changes : ['릴리스 메타데이터 업데이트'],
    ...(isPreview ? {pending: true} : {}),
}
// 같은 버전 줄과, 실수로 커밋된 미리보기 줄(pending)은 빼고 새 줄을 맨 앞에 넣는다.
const withoutCurrent = (releases) => releases.filter((release) => release.version !== releaseVersion && !release.pending)

if (!isPreview) writeJson(VERSION_OUTPUT, {version: releaseVersion})
writeJson(RELEASE_NOTES_OUTPUT, {
    releases: [currentRelease, ...withoutCurrent(readJson(RELEASE_NOTES_OUTPUT).releases)].slice(0, 30),
})
writeJson(RELEASE_NOTES_ARCHIVE_OUTPUT, {
    releases: [currentRelease, ...withoutCurrent(readJson(RELEASE_NOTES_ARCHIVE_OUTPUT).releases)],
})
if (!isPreview && process.env.PRESERVE_RELEASE_NOTES_DRAFT !== 'true') {
    writeFileSync(RELEASE_NOTES_DRAFT, readFileSync(EMPTY_DRAFT, 'utf8'))
}

if (!isPreview) console.log(
    `✅ 릴리스 메타데이터 생성 완료 (${releaseVersion}, 릴리스 노트: ${
        source === 'draft' ? '수동 초안' : '커밋 제목 자동 수집'
    })`,
)
